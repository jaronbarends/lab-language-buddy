import { createHmac, timingSafeEqual } from "node:crypto";

import { readRequiredEnv } from "./read-required-env";

// Server only: reads CONVERSATION_TOKEN_SECRET. Never import this from client code.

/** After this a conversation is over, however few turns it had (ADR-033). */
export const MAX_CONVERSATION_AGE_MS = 3 * 60 * 60 * 1000;

/**
 * What the `interactionId` the client gets stands for. The client keeps it per AI turn
 * and sends it back unseen as `previousInteractionId`, so it does not change.
 *
 * - `geminiInteractionId`: the id Gemini gave the last chat call, which is what the next
 *   call continues from.
 * - `turn`: the number of chat calls in the chain that produced this id.
 * - `startedAtMs`: when the first of them was answered.
 * - `linkId`: the Convex id of the link the conversation belongs to, not its code.
 */
export type Conversation = {
  geminiInteractionId: string;
  turn: number;
  startedAtMs: number;
  linkId: string;
};

export type ReadConversationTokenResult =
  | { ok: true; conversation: Conversation }
  | { ok: false; problem: "unreadable" | "tooOld" };

/** 32 bytes of HMAC-SHA256 as base64url, without padding. */
const SIGNATURE_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const TURN_PATTERN = /^[1-9]\d*$/;
const TIMESTAMP_PATTERN = /^\d+$/;
const LINK_ID_PATTERN = /^[a-z0-9]+$/;

/**
 * The token is `<gemini-id>.<turn>.<started-at-ms>.<link-id>.<hmac>`: the HMAC-SHA256 with
 * `CONVERSATION_TOKEN_SECRET` over the first four parts, as base64url.
 */
export function createConversationToken(conversation: Conversation): string {
  const signedPart = [
    conversation.geminiInteractionId,
    conversation.turn,
    conversation.startedAtMs,
    conversation.linkId,
  ].join(".");
  return `${signedPart}.${sign(signedPart)}`;
}

/** The token for the chat call that continues `previous`, or starts a conversation. */
export function createNextConversationToken(
  previous: Conversation | undefined,
  geminiInteractionId: string,
  linkId: string,
): string {
  return createConversationToken({
    geminiInteractionId,
    turn: (previous?.turn ?? 0) + 1,
    startedAtMs: previous?.startedAtMs ?? Date.now(),
    linkId,
  });
}

/**
 * Checks the signature first, in constant time, and only then reads the parts and the
 * age. No network: this runs before the access check, and anything it rejects is never
 * counted.
 */
export function readConversationToken(
  token: string,
  nowMs: number,
): ReadConversationTokenResult {
  const parts = token.split(".");
  // Read from the end, so a Gemini id with a dot in it would still parse.
  if (parts.length < 5) {
    return { ok: false, problem: "unreadable" };
  }
  const signature = parts[parts.length - 1];
  const signedPart = parts.slice(0, -1).join(".");
  if (!signatureIsValid(signedPart, signature)) {
    return { ok: false, problem: "unreadable" };
  }

  const [turn, startedAtMs, linkId] = parts.slice(-4, -1);
  const geminiInteractionId = parts.slice(0, -4).join(".");
  const partsAreWellFormed =
    geminiInteractionId.length > 0 &&
    TURN_PATTERN.test(turn) &&
    TIMESTAMP_PATTERN.test(startedAtMs) &&
    LINK_ID_PATTERN.test(linkId);
  if (!partsAreWellFormed) {
    return { ok: false, problem: "unreadable" };
  }

  if (nowMs - Number(startedAtMs) > MAX_CONVERSATION_AGE_MS) {
    return { ok: false, problem: "tooOld" };
  }
  return {
    ok: true,
    conversation: {
      geminiInteractionId,
      turn: Number(turn),
      startedAtMs: Number(startedAtMs),
      linkId,
    },
  };
}

function sign(signedPart: string): string {
  return createHmac("sha256", readRequiredEnv("CONVERSATION_TOKEN_SECRET"))
    .update(signedPart)
    .digest("base64url");
}

// Compares the base64url text, not the decoded bytes: the last of the 43 characters
// carries two unused bits, so decoding would accept a few altered signatures too.
function signatureIsValid(signedPart: string, signature: string): boolean {
  if (!SIGNATURE_PATTERN.test(signature)) {
    return false;
  }
  return timingSafeEqual(Buffer.from(signature), Buffer.from(sign(signedPart)));
}
