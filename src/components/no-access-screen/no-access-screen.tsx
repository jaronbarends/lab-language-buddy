import { BrandHeader } from "@/components/brand-header";
import { InfoFeedback } from "@/components/ui/feedback";
import { NO_ACCESS_MESSAGE } from "@/lib/refusal-notices";

import styles from "./no-access-screen.module.css";

/**
 * In place of the setup screen when there is no link cookie (PDR-023): no button and no
 * choices, since nothing on this page can let the guest in; only the invitation link can.
 * One text for everyone, also when the app is opened from the home screen.
 *
 * No state and no handlers, so this stays a server component.
 */
export function NoAccessScreen() {
  return (
    <main className={styles.screen}>
      {/*
        The whole header, logo, name and tagline, as on the setup screen. Jarón chose the
        shared header of the setup screen, so the guest sees the same app.
      */}
      <BrandHeader />

      <InfoFeedback>{NO_ACCESS_MESSAGE}</InfoFeedback>
    </main>
  );
}
