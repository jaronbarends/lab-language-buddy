import type { NextRequest } from "next/server";

import { checkConversationAccess } from "@/lib/access/check-conversation-access";
import { createNextConversationToken } from "@/lib/access/conversation-token";
import { errorResponse, readChatRequestBody } from "@/lib/chat-request";
import type { ChatResponse } from "@/lib/chat-schema";

import { askGemini } from "./gemini-chat";

export async function POST(request: NextRequest) {
  const parsed = await readChatRequestBody(request);
  if (!parsed.ok) {
    return parsed.response;
  }
  const body = parsed.body;

  const access = await checkConversationAccess(
    request,
    "chat",
    body.kind === "userTurn" ? body.previousInteractionId : undefined,
  );
  if (!access.ok) {
    return access.response;
  }

  try {
    const { previousConversation } = access;
    const { geminiInteractionId, reply } = await askGemini(
      body,
      previousConversation?.geminiInteractionId,
      request.signal,
    );
    // The client gets a conversation token, not Gemini's id (ADR-033).
    const interactionId = createNextConversationToken(
      previousConversation,
      geminiInteractionId,
      access.linkId,
    );
    return Response.json({ interactionId, reply } satisfies ChatResponse);
  } catch (error) {
    // Provider errors can carry request details, and a missing API key is not the
    // caller's business; both stay in the server log.
    console.error("Chat request failed:", error);
    return errorResponse("The chat request failed", 500);
  }
}
