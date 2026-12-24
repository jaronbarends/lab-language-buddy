import type { NextRequest } from "next/server";
import { z } from "zod";

import { checkAccess } from "@/lib/access/check-access";
import { errorResponse } from "@/lib/chat-request";

const TOKEN_URL = "https://api.deepgram.com/v1/auth/grant";

const TokenResponseSchema = z.object({ access_token: z.string().min(1) });

export async function POST(request: NextRequest) {
  // Closed unless Deepgram is the provider the app uses: a Deepgram token cannot be
  // limited to live STT, so it is not handed out for nothing (ADR-033).
  if (process.env.NEXT_PUBLIC_STT_PROVIDER !== "deepgram") {
    return errorResponse("Deepgram is not the active speech recognition provider", 404);
  }

  const access = await checkAccess(request, "sttToken");
  if (!access.ok) {
    return access.response;
  }

  try {
    return Response.json({ accessToken: await mintLiveToken(request.signal) });
  } catch (error) {
    // The provider's response can carry request details, and a missing API key is not
    // the caller's business; both stay in the server log.
    console.error("Speech recognition token request failed:", error);
    return errorResponse("The speech recognition token request failed", 500);
  }
}

// Mints a short-lived token so the browser can talk to Deepgram's live WebSocket
// directly, without ever seeing the permanent API key. The grant endpoint requires a
// Member-role key (a viewer-role key gets 403 FORBIDDEN). On the WebSocket itself this
// token needs the 'Bearer' Sec-WebSocket-Protocol scheme, not 'token' — that one is for
// the permanent key only (see src/lib/stt/deepgram.ts).
async function mintLiveToken(signal: AbortSignal): Promise<string> {
  const apiKey = process.env.DEEPGRAM_API_KEY;
  if (!apiKey) {
    throw new Error("Missing DEEPGRAM_API_KEY");
  }

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Token ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({}),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Deepgram grant failed (${response.status}): ${await response.text()}`);
  }

  return TokenResponseSchema.parse(await response.json()).access_token;
}
