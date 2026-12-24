import { Logo } from "@/components/logo";

import styles from "./brand-header.module.css";

/*
 * The logo, the app's name and its tagline at the top of the setup screen and the screen
 * without a link cookie, so a guest sees the same app on both. Shared with two callers
 * under the exception in `docs/code-architectuur.md` (2.5): a change to how one looks
 * always has to happen in the other.
 *
 * No outer margin: the space below it belongs to each screen, which passes it in through
 * `className` or keeps it with a `gap`. No state and no handlers, so a server component
 * can render it too.
 */
export function BrandHeader({ className }: { className?: string }) {
  return (
    <header className={[styles.header, className].filter(Boolean).join(" ")}>
      <Logo />
      <div>
        <h1>Language buddy</h1>
        <p className={styles.tagline}>Practice speaking out loud</p>
      </div>
    </header>
  );
}
