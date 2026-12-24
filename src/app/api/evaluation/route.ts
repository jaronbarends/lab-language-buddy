import type { NextRequest } from "next/server";

import { checkConversationAccess } from "@/lib/access/check-conversation-access";
import { errorResponse, readEvaluationRequestBody } from "@/lib/chat-request";

import { askGeminiForEvaluation } from "./gemini-evaluation";

export async function POST(request: NextRequest) {
  const parsed = await readEvaluationRequestBody(request);
  if (!parsed.ok) {
    return parsed.response;
  }

  const access = await checkConversationAccess(
    request,
    "evaluation",
    parsed.body.previousInteractionId,
  );
  if (!access.ok) {
    return access.response;
  }

  try {
    return Response.json(
      await askGeminiForEvaluation(
        parsed.body,
        access.previousConversation?.geminiInteractionId,
        request.signal,
      ),
    );
  } catch (error) {
    // Provider errors can carry request details, and a missing API key is not the
    // caller's business; both stay in the server log.
    console.error("Evaluation request failed:", error);
    return errorResponse("The evaluation request failed", 500);
  }
}
