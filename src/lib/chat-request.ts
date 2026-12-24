import { z } from "zod";

import {
  ChatRequestBodySchema,
  EvaluationRequestBodySchema,
  type ChatError,
  type ChatRequestBody,
  type EvaluationRequestBody,
  type Refusal,
} from "@/lib/chat-schema";

export function errorResponse(message: string, status: number): Response {
  return Response.json({ error: message } satisfies ChatError, { status });
}

/** The status per reason (ADR-033): two reasons share 429 and two share 409. */
const REFUSAL_STATUSES = {
  noAccess: 401,
  linkInactive: 403,
  dailyLimit: 429,
  sharedDailyLimit: 429,
  conversationTurnLimit: 409,
  conversationAgeLimit: 409,
} satisfies Record<Refusal["reason"], number>;

// For logs and curl. What the guest is shown comes from `refusal`, on the client.
const REFUSAL_MESSAGES = {
  noAccess: "No valid invitation link",
  linkInactive: "The invitation link is inactive",
  dailyLimit: "The daily limit is reached",
  sharedDailyLimit: "The daily limit of this link is reached",
  conversationTurnLimit: "The conversation has reached its turn limit",
  conversationAgeLimit: "The conversation has reached its time limit",
} satisfies Record<Refusal["reason"], string>;

/** A paid route turning a call away before the provider: `{ error, refusal }`. */
export function refusalResponse(refusal: Refusal): Response {
  return Response.json(
    { error: REFUSAL_MESSAGES[refusal.reason], refusal } satisfies ChatError,
    { status: REFUSAL_STATUSES[refusal.reason] },
  );
}

type ReadRequestBodyResult<T> =
  | { ok: true; body: T }
  | { ok: false; response: Response };

async function readRequestBody<T>(
  request: Request,
  schema: z.ZodType<T>,
): Promise<ReadRequestBodyResult<T>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      ok: false,
      response: errorResponse("Request body is not valid JSON", 400),
    };
  }

  const parsedBody = schema.safeParse(body);
  if (!parsedBody.success) {
    return {
      ok: false,
      response: errorResponse(z.prettifyError(parsedBody.error), 400),
    };
  }

  return { ok: true, body: parsedBody.data };
}

/** Reads and validates the body of a chat request; shared by the real and the mock route. */
export function readChatRequestBody(
  request: Request,
): Promise<ReadRequestBodyResult<ChatRequestBody>> {
  return readRequestBody(request, ChatRequestBodySchema);
}

/** The same for an evaluation request. */
export function readEvaluationRequestBody(
  request: Request,
): Promise<ReadRequestBodyResult<EvaluationRequestBody>> {
  return readRequestBody(request, EvaluationRequestBodySchema);
}
