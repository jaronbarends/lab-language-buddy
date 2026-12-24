import type { NextRequest } from "next/server";

import { errorResponse, refusalResponse } from "@/lib/chat-request";

import { checkAccess } from "./check-access";
import { readConversationToken, type Conversation } from "./conversation-token";
import { readRequiredEnv } from "./read-required-env";

// Server only. Never import this from client code.

export type ConversationAccessResult =
  | {
      ok: true;
      linkId: string;
      /** The conversation this call continues; `undefined` when it starts one. */
      previousConversation: Conversation | undefined;
    }
  | { ok: false; response: Response };

/**
 * `checkAccess` for the two Gemini routes, which also guard the length of a conversation
 * (ADR-033). With a `previousInteractionId` it first reads the conversation token, with no
 * network: a forged or unreadable token is a 400 and a conversation past its maximum age
 * a refusal, both without a count and without a call to Gemini. Then the check, with the
 * token's link and, for chat, its turn, so a call past K is refused before it is counted.
 *
 * Only a chat call adds a turn: the evaluation branches off the conversation and its own
 * id is never handed back (ADR-007), so it checks the token but passes no turn.
 *
 * Shared with only two callers, which goes against the rule of three in
 * `docs/code-architectuur.md` (2.5): its one exception is a shared look, not shared
 * logic. Shared anyway because this is the security check on the conversation token, its
 * signature, link, turn and age. Two copies that drifted apart would leave a hole in one
 * of the two routes.
 */
export async function checkConversationAccess(
  request: NextRequest,
  route: "chat" | "evaluation",
  previousInteractionId: string | undefined,
): Promise<ConversationAccessResult> {
  try {
    // Read even when there is no token yet: without the secret the chat route could not
    // sign its answer, and it should fail before Gemini, not after.
    readRequiredEnv("CONVERSATION_TOKEN_SECRET");
  } catch (error) {
    console.error("Access check failed:", error);
    return { ok: false, response: errorResponse("The access check failed", 500) };
  }

  if (previousInteractionId === undefined) {
    const access = await checkAccess(request, route);
    return access.ok ? { ...access, previousConversation: undefined } : access;
  }

  const token = readConversationToken(previousInteractionId, Date.now());
  if (!token.ok && token.problem === "unreadable") {
    return {
      ok: false,
      response: errorResponse("previousInteractionId is not a valid conversation token", 400),
    };
  }
  if (!token.ok) {
    return { ok: false, response: refusalResponse({ reason: "conversationAgeLimit" }) };
  }

  const { conversation } = token;
  const access = await checkAccess(request, route, {
    linkId: conversation.linkId,
    turn: route === "chat" ? conversation.turn : undefined,
  });
  return access.ok ? { ...access, previousConversation: conversation } : access;
}
