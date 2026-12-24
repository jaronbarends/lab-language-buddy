import type { Refusal } from "@/lib/chat-schema";

/*
 * What a guest is told when they can't go on (PDR-023): without a link cookie, and when a
 * paid route turned a call away. The texts are Jarón's, word for word, capitals and
 * punctuation included.
 */

/** Only for the screen on `/` without a link cookie; the error panel has its own texts. */
export const NO_ACCESS_MESSAGE =
  "To begin using Language buddy, open the invitation link you received.";

/** Shown in the error panel in place of "Something went wrong" and its message. */
export type RefusalNotice = {
  title: string;
  message: string;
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
        message: `The app has a limit of ${refusal.limit} turns per day. You can practice again tomorrow.`,
      };
    case "sharedDailyLimit":
      return {
        title: "Daily limit reached",
        message:
          "Language buddy has reached its limit for today. You can practice again tomorrow.",
      };
    // Mid-session, `noAccess` means the cookie has gone or its code is no longer a known
    // link. To the guest that is the same as a link that was switched off, so it gets the
    // same text.
    case "noAccess":
    case "linkInactive":
      return {
        title: "Invitation link inactive",
        message: "The invitation link you originally used is no longer valid.",
      };
    case "conversationTurnLimit":
      return {
        title: "Conversation limit reached",
        message: `This conversation has reached its limit of ${refusal.limit} turns. End the session to start a new one.`,
      };
    case "conversationAgeLimit":
      return {
        title: "Conversation limit reached",
        message:
          "This conversation has reached its time limit. End the session to start a new one.",
      };
  }
}
