"use client";

import { useEffect, type Dispatch } from "react";

import { RefusalError } from "@/lib/post-json";
import {
  turnStateIs,
  type SessionAction,
  type SessionState,
} from "@/lib/session-reducer";
import { getConfiguredStartFunction } from "@/lib/stt";

// Read when the module loads, so an unknown NEXT_PUBLIC_STT_PROVIDER fails at once and
// not on the first tap on the microphone.
const startTranscription = getConfiguredStartFunction();

/**
 * Runs the configured speech recognition provider: while the turn state is `listening`,
 * audio goes out and `TRANSCRIPT_UPDATED` comes back, or `FAILED` if any step breaks.
 *
 * Leaving `listening` (Send, Edit, Cancel, a failure) ends all of it in the effect
 * cleanup, and the provider's engine detaches its handlers first, so nothing can arrive
 * after the state was left (the reducer's contract for async sources). Whatever the
 * provider has not yet flushed at that moment is dropped; the transcript on screen,
 * interim words included, is what Send, Edit and Cancel act on.
 */
export function useLiveTranscription(
  state: SessionState,
  dispatch: Dispatch<SessionAction>,
): void {
  const turnStateIsListening = turnStateIs(state, "listening");
  // Frozen for the session, so it never changes while `listening` stays true.
  const language = state.phase === "conversation" ? state.config.language : null;

  useEffect(() => {
    if (!turnStateIsListening || !language) {
      return;
    }

    const stopTranscription = startTranscription(language, {
      onMicrophoneStarted() {
        dispatch({ type: "MICROPHONE_STARTED" });
      },
      onTranscript(transcript) {
        dispatch({ type: "TRANSCRIPT_UPDATED", transcript });
      },
      onFailed(message, error) {
        console.error(error);
        dispatch({
          type: "FAILED",
          message,
          detail: error instanceof Error ? `${error.name}: ${error.message}` : String(error),
          // Set when the token route turned the call away (ADR-033). It rides on the
          // error itself, so `SttCallbacks` needs no callback of its own for it.
          refusal: error instanceof RefusalError ? error.refusal : undefined,
        });
      },
    });

    // Leaving `listening` runs the effect cleanup, which ends
    // the provider's engine.
    return stopTranscription;
  }, [turnStateIsListening, language, dispatch]);
}
