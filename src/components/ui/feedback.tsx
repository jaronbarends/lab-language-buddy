import type { ComponentType, ReactNode } from "react";

import { InfoIcon, WarningIcon, type IconProps } from "./icons";
import styles from "./feedback.module.css";

/*
 * The box the error message and the info notice share (PDR-020). What has to change in
 * both at once — the corners, the padding, the border width, where the icon, the title
 * and the text sit, and how the title looks — lives here; what sets one apart (colour,
 * icon, role) lives in the variants below, and the words come from the caller: the title
 * as a prop, the text and its typography as children.
 */

/** What goes in the text column: the same for every variant. */
type FeedbackTextProps = {
  /** A bold first line above the children, such as "Something went wrong". */
  title?: string;
  children: ReactNode;
};

type FeedbackProps = FeedbackTextProps & {
  variant: "error" | "info";
  icon: ComponentType<IconProps>;
  role?: "alert";
};

// Not exported: a box always comes with a variant, its icon and its role.
//
// The title is the first child of the text column, ahead of the children, as the error
// panel used to pass it itself, so it lands in the same place. Here rather than in each
// variant, now that the info notice has one too: where the title sits and how it looks
// has to change in both at once. Without a title nothing extra is rendered, so a box
// without one is the same markup as before the prop existed.
function Feedback({
  variant,
  icon: Icon,
  role,
  title,
  children,
}: FeedbackProps) {
  return (
    <div className={`${styles.feedback} ${styles[variant]}`} role={role}>
      <Icon size={24} />
      <div className={styles.text}>
        {title && <span className={styles.title}>{title}</span>}
        {children}
      </div>
    </div>
  );
}

// ErrorFeedback and InfoFeedback rather than Error and Info: a component called Error
// would shadow JavaScript's built-in Error in every file that imports it.
export function ErrorFeedback({ title, children }: FeedbackTextProps) {
  return (
    <Feedback variant="error" icon={WarningIcon} role="alert" title={title}>
      {children}
    </Feedback>
  );
}

export function InfoFeedback({ title, children }: FeedbackTextProps) {
  return (
    <Feedback variant="info" icon={InfoIcon} title={title}>
      {children}
    </Feedback>
  );
}
