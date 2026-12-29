import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

import { ChatResponseSchema, type ChatRequestBody } from "@/lib/chat-schema";
import { pickOpeningTopic } from "@/lib/opening-topics";
import {
  buildAiStartingPrompt,
  buildChatSystemInstruction,
} from "@/lib/prompt";

// Server only: reads the API key. Never import this from client code.

const MODEL = "gemini-3.1-flash-lite";

/**
 * The most one reply may cost in output (ADR-033). Thinking counts towards it: with
 * `thinking_level: "high"` and a limit of 80, 74 thought tokens left 2 for the reply and
 * cut the JSON off. On 23-12-2026 five chat calls with the model's default thinking used
 * 50 to 66 output tokens and no thought tokens; this is 15 times the highest. Measure
 * again before lowering it, or when the model or its thinking level changes.
 */
const MAX_OUTPUT_TOKENS = 1024;

/**
 * What Gemini is asked to produce. Just the reply: the correction of the user's message
 * comes from its own call, `/api/evaluation`, so that it stays out of this conversation
 * chain and does not delay the reply. The reply rule comes from the response schema, so
 * what the client accepts and what Gemini is told cannot differ.
 */
const GeminiReplySchema = z.object({
  reply: ChatResponseSchema.shape.reply.describe(
    "The AI conversation partner's reply, in the target language.",
  ),
});

const GeminiReplyJSONSchema = z.toJSONSchema(GeminiReplySchema);

/** Gemini's own id for this call, which the route wraps in a conversation token. */
export type GeminiReply = { geminiInteractionId: string; reply: string };

/**
 * `previousGeminiInteractionId` is the bare Gemini id from the conversation token, not
 * the body's `previousInteractionId`, which is the token itself.
 */
export async function askGemini(
  body: ChatRequestBody,
  previousGeminiInteractionId: string | undefined,
  signal: AbortSignal,
): Promise<GeminiReply> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY");
  }

  // The topic goes in the opening call's input, not in the system instruction: that is
  // sent again on every call (see below), so a random topic there would change every turn.
  const input =
    body.kind === "userTurn"
      ? body.input
      : buildAiStartingPrompt(pickOpeningTopic(body.level));

  const ai = new GoogleGenAI({ apiKey });

  // The conversation history comes from `previous_interaction_id`, but the model,
  // system instruction and response format are sent on every call: they belong to the
  // interaction, not to the chain.
  const response = await ai.interactions.create(
    {
      model: MODEL,
      input,
      system_instruction: buildChatSystemInstruction(
        body.language,
        body.level,
      ),
      previous_interaction_id: previousGeminiInteractionId,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: GeminiReplyJSONSchema,
      },
      generation_config: { max_output_tokens: MAX_OUTPUT_TOKENS },
    },
    { signal },
  );

  // Said outright, because the JSON parse below would only report a cut-off string.
  if (response.status === "incomplete") {
    throw new Error("Gemini's output was cut off (status incomplete)");
  }
  if (!response.output_text) {
    throw new Error("Gemini returned no output text");
  }

  const { reply } = GeminiReplySchema.parse(JSON.parse(response.output_text));

  return { geminiInteractionId: response.id, reply };
}
