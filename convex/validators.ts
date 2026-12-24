import { v } from "convex/values";

/**
 * The routes that cost money at a provider, each with its own daily counter (ADR-033).
 * `sttToken` is the token route of the active STT provider only: the other one answers
 * 404 before it ever gets here.
 */
export const paidRouteValidator = v.union(
  v.literal("sttToken"),
  v.literal("chat"),
  v.literal("evaluation"),
  v.literal("tts"),
);

/**
 * The refusals the check itself can give. They mirror `RefusalSchema` in
 * `src/lib/chat-schema.ts`, minus `conversationAgeLimit`, which the chat routes decide
 * on their own from the conversation token. The Next side assigns the check's result to
 * `Refusal`, so a reason added here without one there fails the typecheck.
 */
export const refusalValidator = v.union(
  v.object({ reason: v.literal("noAccess") }),
  v.object({ reason: v.literal("linkInactive") }),
  v.object({ reason: v.literal("dailyLimit"), limit: v.number() }),
  v.object({ reason: v.literal("sharedDailyLimit") }),
  v.object({ reason: v.literal("conversationTurnLimit"), limit: v.number() }),
);

/**
 * What a link code may look like: the readable `portfolio` as well as a random personal
 * code (22 characters of base64url). The Next side checks a code from the URL or the
 * cookie against the same pattern before it calls the check, so this is the one place
 * that decides it.
 */
export const LINK_CODE_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
