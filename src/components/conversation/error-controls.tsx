"use client";

import { Button } from "@/components/ui/button";
import { ErrorFeedback } from "@/components/ui/feedback";
import { FinishIcon } from "@/components/ui/icons";
import { unlockAudio } from "@/hooks/use-audio-playback";
import { useSessionDispatch } from "@/hooks/use-session-dispatch";
import { getRefusalNotice } from "@/lib/refusal-notices";
import type { ErrorTurnState } from "@/lib/session-reducer";

import styles from "./conversation-controls.module.css";
import errorStyles from "./error-controls.module.css";

type ErrorControlsProps = {
  turnState: ErrorTurnState;
};

export function ErrorControls({ turnState }: ErrorControlsProps) {
  const dispatch = useSessionDispatch();

  function handleTryAgain() {
    // Trying again after a failed AI call ends in the AI speaking, and this click is the
    // gesture that has to unlock the audio, as in Start chat and Send.
    unlockAudio();
    dispatch({ type: "ERROR_DISMISSED" });
  }

  const endSessionButton = (
    <Button
      variant="secondary"
      icon={<FinishIcon />}
      onClick={() => dispatch({ type: "SESSION_ENDED" })}
    >
      End session
    </Button>
  );

  // A refusal says why and offers only End session: Try again would only be turned away
  // again (PDR-023). The button stands alone at full width, as End session does in the
  // idle controls; the plan did not say where it goes.
  if (turnState.refusal) {
    const notice = getRefusalNotice(turnState.refusal);
    return (
      <div className={styles.controls}>
        <ErrorFeedback>
          <span className={errorStyles.errorTitle}>{notice.title}</span>
          <span>{notice.message}</span>
        </ErrorFeedback>
        {endSessionButton}
      </div>
    );
  }

  return (
    <div className={styles.controls}>
      <ErrorFeedback>
        <span className={errorStyles.errorTitle}>Something went wrong</span>
        <span>{turnState.message}</span>
        {turnState.detail && <span>{turnState.detail}</span>}
      </ErrorFeedback>
      <div className={styles.sideBySide}>
        <Button variant="secondary" onClick={handleTryAgain}>
          Try again
        </Button>
        {endSessionButton}
      </div>
    </div>
  );
}
