import { BrandHeader } from "@/components/brand-header";
import { ErrorFeedback, InfoFeedback } from "@/components/ui/feedback";
import { INVALID_LINK_NOTICE, NO_COOKIE_NOTICE } from "@/lib/refusal-notices";

import styles from "./no-access-screen.module.css";

type NoAccessScreenProps = {
  /** The guest just came from `/i/<code>` with a code that isn't an active link. */
  linkIsInvalid: boolean;
};

/**
 * In place of the setup screen when there is no link cookie (PDR-023): no button and no
 * choices, since nothing on this page can let the guest in; only the invitation link can.
 * One text for everyone, also when the app is opened from the home screen, except right
 * after a link that didn't work: then the error says so, in place of the info notice, as
 * its text already says what to do.
 *
 * No state and no handlers, so this stays a server component.
 */
export function NoAccessScreen({ linkIsInvalid }: NoAccessScreenProps) {
  return (
    <main className={styles.screen}>
      {/*
        The whole header, logo, name and tagline, as on the setup screen. Jarón chose the
        shared header of the setup screen, so the guest sees the same app.
      */}
      <BrandHeader />

      {linkIsInvalid ? (
        <ErrorFeedback title={INVALID_LINK_NOTICE.title}>
          <span>{INVALID_LINK_NOTICE.message}</span>
        </ErrorFeedback>
      ) : (
        <InfoFeedback title={NO_COOKIE_NOTICE.title}>
          <span>{NO_COOKIE_NOTICE.message}</span>
        </InfoFeedback>
      )}
    </main>
  );
}
