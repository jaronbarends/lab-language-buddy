"use client";

import { useEffect, type Dispatch } from "react";

import type { LanguageCode } from "@/lib/languages";
import { createMicReadyChimeDataUri } from "@/lib/mic-ready-chime";
import {
  turnStateIs,
  type SessionAction,
  type SessionState,
} from "@/lib/session-reducer";
import type { TtsRequestBody } from "@/lib/tts/types";
import {
  countSpokenWords,
  estimateWordTimings,
  type WordTiming,
} from "@/lib/word-timing";

// ~2 ms of silence; only used to unlock the shared audio element inside a user gesture.
const SILENT_AUDIO_SRC =
  "data:audio/wav;base64,UklGRuwAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YcgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";

// One element for the whole session. iOS Safari lets an element play only if it was
// started inside a user gesture, and the AI's reply is played several awaited fetches
// later, when that gesture is long gone. So an element is started with silence during
// the click, and then reused (by changing its `src`) for every reply and for the
// mic-ready chime.
let sharedAudio: HTMLAudioElement | null = null;

/**
 * How close to the end the AI's speech is paused instead of left to end by itself.
 * Together with `EARLY_END_CHECK_MS` the speech is cut 0.10 to 0.15 s before its end.
 * Listening on an iPhone and on desktop Chrome showed enough silence at the end that no
 * spoken text is lost. Worth listening again if the TTS provider or voice changes.
 */
const EARLY_END_SECONDS = 0.15;

/** How often the playback position is checked for the early end. */
const EARLY_END_CHECK_MS = 50;

/**
 * Must be called synchronously from a click handler, before anything awaits: in every
 * click that can lead to the AI speaking (Start chat, Send, Try again). Reply calls it
 * only when it cuts the AI off; `handleReply` in `IdleControls` says why. Best-effort; a
 * real playback failure shows up in `useAudioPlayback`.
 *
 * Start chat is a form's submit button, so the call belongs in that button's `onClick`,
 * not in the form's `onSubmit`: the click always fires first, and pressing Enter makes
 * the browser fire a click on the default button too.
 */
export function unlockAudio(): void {
  sharedAudio ??= new Audio();
  sharedAudio.src = SILENT_AUDIO_SRC;
  sharedAudio.play().catch(() => {
    // Unlocking is allowed to fail; a refused unlock surfaces when the reply plays.
  });
}

// Made once, when the module loads, as in the version chosen by ear on the iPhone (PDR-024). A
// builder choice over making it on the first call: that would put the work (a few
// milliseconds) at the very moment the chime should sound.
const MIC_READY_CHIME_SRC = createMicReadyChimeDataUri();

/**
 * Plays the mic-ready chime (PDR-024, Een geluid als de microfoon klaar is) on the
 * shared audio element, which Start chat has already unlocked. `useMicReadyChime` calls
 * it when the microphone goes live. The chime plays to its natural end; it needs no
 * early pause like the AI's speech. Sound around the opening of the microphone is
 * delicate on an iPhone; ADR-032 (Reply ontgrendelt audio alleen bij afkappen) says why,
 * and what was tested for this chime.
 *
 * It sets no `on…` handler, listener or timer, but it does replace the shared element's
 * `src`, so it may only be called while no AI speech is playing: in `aiSpeaking` the
 * handlers of `useAudioPlayback` would take the chime's end for the end of the speech.
 * Its one caller, `useMicReadyChime`, only calls it in `listening`. Never throws: a
 * missing element or a refused `play()` is only a warning.
 */
export function playMicReadyChime(): void {
  const audio = sharedAudio;
  if (!audio) {
    console.warn("Mic-ready chime not played: audio was never unlocked");
    return;
  }

  audio.src = MIC_READY_CHIME_SRC;
  audio.play().catch((error: unknown) => {
    console.warn("Mic-ready chime did not play", error);
  });
}

/**
 * The spoken half of the AI's turn: while the turn state is `aiSpeaking`, fetch the
 * audio for that turn, play it, report how many words have been spoken as it goes
 * (`AI_SPEECH_PROGRESSED`), and answer with `AI_SPEECH_FINISHED` or `AI_SPEECH_FAILED`. A failure is not an error state: the text is already on screen,
 * so the reducer degrades to text-only and this logs it.
 *
 * Leaving `aiSpeaking` (Reply cuts the AI off) ends everything in the effect cleanup:
 * the request is aborted, the handlers detached and the audio paused, so a late event
 * from this turn can't reach the next one.
 */
export function useAudioPlayback(
  state: SessionState,
  dispatch: Dispatch<SessionAction>,
  enabled: boolean,
): void {
  const speakingTurnId = turnStateIs(state, "aiSpeaking")
    ? state.turnState.turnId
    : null;
  const speakingText =
    state.phase === "conversation"
      ? state.turns.find((turn) => turn.id === speakingTurnId)?.text
      : undefined;
  const language = state.phase === "conversation" ? state.config.language : null;

  useEffect(() => {
    if (!enabled || !speakingTurnId || !speakingText || !language) {
      return;
    }

    const turnId = speakingTurnId;
    const audio = sharedAudio;
    const abortController = new AbortController();
    let objectUrl: string | null = null;
    let stopEarlyEndTimer: (() => void) | undefined;

    function fail(error: unknown) {
      console.error(error);
      dispatch({ type: "AI_SPEECH_FAILED", turnId });
    }

    if (!audio) {
      fail(new Error("Audio was never unlocked"));
      return;
    }

    fetchSpeech(speakingText, language, abortController.signal)
      .then((speech) => {
        // The state may have been left between the response arriving and this running.
        if (abortController.signal.aborted) {
          return;
        }

        objectUrl = URL.createObjectURL(speech);

        // The highlight follows `currentTime` against estimated word start times (see
        // `estimateWordTimings` for why they are estimates). The timings are made on
        // the first tick instead of on `loadedmetadata`, because Safari can report an
        // `Infinity` duration until later and `estimateWordTimings` refuses that: until
        // the duration is known there is simply no highlight yet.
        let wordTimings: WordTiming[] | null = null;
        audio.ontimeupdate = () => {
          if (!wordTimings) {
            if (!Number.isFinite(audio.duration)) {
              return;
            }
            wordTimings = estimateWordTimings(speakingText, audio.duration);
          }

          dispatch({
            type: "AI_SPEECH_PROGRESSED",
            turnId,
            spokenWordCount: countSpokenWords(wordTimings, audio.currentTime),
          });
        };
        audio.onended = () => dispatch({ type: "AI_SPEECH_FINISHED", turnId });
        audio.onerror = () => fail(new Error("Audio playback failed"));
        audio.src = objectUrl;

        // Ends the speech shortly before `ended`; see the docblock of `startEarlyEndTimer`.
        // The `onended` handler above stays as the fallback for when the duration is not
        // known or the timer is throttled.
        stopEarlyEndTimer = startEarlyEndTimer(audio, () =>
          dispatch({ type: "AI_SPEECH_FINISHED", turnId }),
        );

        return audio.play();
      })
      .catch((error: unknown) => {
        if (abortController.signal.aborted) {
          return;
        }
        fail(error);
      });

    return () => {
      abortController.abort();
      stopEarlyEndTimer?.();
      audio.ontimeupdate = null;
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [enabled, speakingTurnId, speakingText, language, dispatch]);
}

/**
 * On an iPhone, the browser's own speech recognition can fail once the AI's speech has
 * played to its natural end (`ended`): it starts, but receives no audio (see JNL-004,
 * Openstaande kwesties, K9). The cause is not known. It did not happen when Reply cut the
 * speech off while it was still playing, so we do the same ourselves: pause shortly
 * before the end and call `onEarlyEnd` from here, so the audio element never reaches
 * `ended`. The caller's `onended` handler stays as the fallback for when the duration is
 * not known or the timer is throttled.
 *
 * This runs in every browser, not only on iOS, on purpose. The problems were seen on an
 * iPhone; on desktop Chrome the speech also got quieter, which the mitigations prevent
 * too, and the recognition not starting was not seen on desktop. There is no platform
 * check, so the code stays simple. If the mitigation is no longer needed on the iPhone,
 * it is probably not needed on desktop either.
 *
 * Returns a function that stops the timer.
 */
function startEarlyEndTimer(
  audio: HTMLAudioElement,
  onEarlyEnd: () => void,
): () => void {
  const timer = setInterval(() => {
    // currentTime > 0: a stale duration from the previous src must not end it at once.
    if (
      audio.currentTime > 0 &&
      Number.isFinite(audio.duration) &&
      audio.duration - audio.currentTime < EARLY_END_SECONDS
    ) {
      clearInterval(timer);
      audio.onended = null;
      audio.pause();
      onEarlyEnd();
    }
  }, EARLY_END_CHECK_MS);

  return function stopEarlyEndTimer() {
    clearInterval(timer);
  };
}

async function fetchSpeech(
  text: string,
  language: LanguageCode,
  signal: AbortSignal,
): Promise<Blob> {
  const body: TtsRequestBody = { text, language };
  const response = await fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Speech request failed with status ${response.status}`);
  }

  return response.blob();
}
