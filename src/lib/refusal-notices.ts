import type { Refusal } from "@/lib/chat-schema";

/*
 * What a guest is told when they can't go on (PDR-023): without a link cookie, after an
 * invitation link that didn't work, and when a paid route turned a call away. The texts
 * are Jarón's, word for word, capitals, punctuation and parentheses included.
 */

/**
 * Shown in the error panel in place of "Something went wrong" and its message, and on the
 * screen without a link cookie, with or without a link that didn't work.
 */
export type RefusalNotice = {
  title: string;
  message: string;
  /**
   * Why the app has the limit, as a line of its own directly below the message, as the
   * detail line sits below "Something went wrong". Only some notices have one (PDR-023).
   * An optional field rather than a list of paragraphs, a choice made when it was added:
   * a notice has at most this one extra line, and a list would make every other notice a
   * one-item array.
   */
  explanation?: string;
};

/**
 * The one explanation of the limits, shared by the daily limits and the turn limit of a
 * conversation, so the sentence exists once.
 */
const COST_EXPLANATION =
  "(The app is free, so unfortunately we have to limit our costs.)";

/**
 * Only for the screen on `/` without a link cookie, when the guest didn't just come from
 * a link that didn't work; the error panel has its own texts.
 */
export const NO_COOKIE_NOTICE: RefusalNotice = {
  title: "Use your invitation link",
  message:
    "Language buddy currently works on an invitation-only basis. Please use the invitation link you received.",
};

/**
 * For the screen on `/` without a link cookie, when `/i/<code>` sent the guest there with
 * `?invite=invalid`: the code is unknown or its link has been switched off.
 */
export const INVALID_LINK_NOTICE: RefusalNotice = {
  title: "Invitation link invalid",
  message:
    "The invitation link you used is invalid or expired. Please check the link you received and try again.",
};

/**
 * Accepts every refusal, so a reason added to `RefusalSchema` without a case here is a
 * compile error (the function would not return on every path) rather than a blank panel.
 */
export function getRefusalNotice(refusal: Refusal): RefusalNotice {
  switch (refusal.reason) {
    case "dailyLimit":
      return {
        title: "Daily limit reached",
        message: `Sorry, Language buddy has reached its limit of ${refusal.limit} turns per day. Please come back tomorrow to practice again.`,
        explanation: COST_EXPLANATION,
      };
    case "sharedDailyLimit":
      return {
        title: "Daily limit reached",
        message:
          "Sorry, Language buddy has reached its usage limit for today. Please come back tomorrow to practice again.",
        explanation: COST_EXPLANATION,
      };
    // Mid-session, `noAccess` means the cookie has gone or its code is no longer a known
    // link. To the guest that is the same as a link that was switched off, so it gets the
    // same text.
    case "noAccess":
    case "linkInactive":
      return {
        title: "Invitation link inactive",
        message:
          "Sorry, the invitation link you originally used is no longer valid.",
      };
    case "conversationTurnLimit":
      return {
        title: "Conversation limit reached",
        message: `Sorry, this conversation has reached its limit of ${refusal.limit} turns.`,
        explanation: COST_EXPLANATION,
      };
    // No explanation here, and not by oversight: PDR-023 gives it to the turn limit, not
    // to the age limit.
    case "conversationAgeLimit":
      return {
        title: "Conversation limit reached",
        message:
          "Sorry, this conversation has reached its time limit. End the session to start a new one.",
      };
  }
}
