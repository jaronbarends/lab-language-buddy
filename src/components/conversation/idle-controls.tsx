"use client";

import { Button } from "@/components/ui/button";
import { FinishIcon, MicIcon } from "@/components/ui/icons";
import { unlockAudio } from "@/hooks/use-audio-playback";
import { useSessionDispatch } from "@/hooks/use-session-dispatch";
import type { IdleTurnState } from "@/lib/session-reducer";

import styles from "./conversation-controls.module.css";

type IdleControlsProps = {
  turnState: IdleTurnState;
  /** No turns yet, so there is nothing to reply to — see the Reply label below. */
  conversationIsEmpty: boolean;
};

/**
 * awaitingUser / aiThinking / aiSpeaking. Reply is disabled only while the AI is
 * thinking. While it speaks, Reply is enabled and cuts the speech off (see
 * `LISTENING_STARTED` in the reducer): an explicit tap, not the continuous-mic model,
 * which stays out of scope.
 */
export function IdleControls({
  turnState,
  conversationIsEmpty,
}: IdleControlsProps) {
  const dispatch = useSessionDispatch();

  function handleReply() {
    // Audio is unlocked here only when Reply cuts the AI off. On an iPhone the recording
    // can fail in the second turn (see JNL-004, Openstaande kwesties, K9). `unlockAudio()`
    // starts a ~2 ms silent clip on the shared audio element. When Reply cuts the AI off,
    // the code has the cleanup in `useAudioPlayback` (leaving `aiSpeaking`) pause that
    // clip in the same tick; that was read from the code, not observed on the phone. On
    // that path the iPhone records. In `awaitingUser` there is no playback left to clean
    // up, so nothing would pause the clip and it would play to its natural end just as
    // the microphone opens (this also holds for "Start conversation", where there was
    // never an AI turn). With Deepgram on iOS 27.2.1 the second turn failed with the clip
    // in 2 of 2 runs and recorded without it in 3 of 3 (`docs/ios-stt-runs.md`, rounds 5
    // and 6). In round 4, whose iOS version wasn't recorded, it also failed with the clip
    // every time. Why the natural end breaks the recording is still unknown.
    //
    // The unlock isn't needed in `awaitingUser`: after Reply the AI only speaks again
    // after Send, which unlocks the audio itself. The call stays in the cut-off path so
    // that path is exactly as it was when it was seen working.
    const replyCutsTheAiOff = turnState.name === "aiSpeaking";
    if (replyCutsTheAiOff) {
      unlockAudio();
    }
    dispatch({ type: "LISTENING_STARTED" });
  }

  // Deliberate difference from resources/screenshots-reference/, where Reply is grey
  // in every state: here it's a primary button, so it goes magenta once it's actually
  // tappable and grey while the AI is thinking. Confirmed as intended — not a drift
  // from the reference to be tidied up later.
  const replyIsAvailable =
    turnState.name === "awaitingUser" || turnState.name === "aiSpeaking";

  // "Reply" is wrong before anyone has said anything, which is the case when the
  // user was the one picked to open the conversation. Gated on the button actually
  // being available too: with the AI opening, the turn list is briefly empty while
  // it thinks, and the disabled button should not be inviting the user to start.
  const replyWouldOpenTheConversation = conversationIsEmpty && replyIsAvailable;

  return (
    <div className={styles.controls}>
      <Button
        variant="primary"
        icon={<MicIcon />}
        onClick={handleReply}
        disabled={!replyIsAvailable}
      >
        {replyWouldOpenTheConversation ? "Start conversation" : "Reply"}
      </Button>
      <Button
        variant="secondary"
        icon={<FinishIcon />}
        onClick={() => dispatch({ type: "SESSION_ENDED" })}
      >
        End session
      </Button>
    </div>
  );
}
