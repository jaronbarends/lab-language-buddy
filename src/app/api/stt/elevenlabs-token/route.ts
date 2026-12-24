import type { NextRequest } from "next/server";
import { z } from "zod";

import { checkAccess } from "@/lib/access/check-access";
import { errorResponse } from "@/lib/chat-request";

/**
 * The longest one recording may last, in seconds (ADR-033), so one token has a known
 * cost. ElevenLabs then closes the session with `session_time_limit_exceeded`, which
 * `src/lib/stt/elevenlabs.ts` treats as a fatal error.
 */
const MAX_SESSION_DURATION_SECONDS = 120;

const TOKEN_URL = `https://api.elevenlabs.io/v1/single-use-token/realtime_scribe?max_session_duration_seconds=${MAX_SESSION_DURATION_SECONDS}`;

const TokenResponseSchema = z.object({ token: z.string().min(1) });

export async function POST(request: NextRequest) {
  // Closed unless ElevenLabs is the provider the app uses (ADR-033).
  if (process.env.NEXT_PUBLIC_STT_PROVIDER !== "elevenlabs") {
    return errorResponse("ElevenLabs is not the active speech recognition provider", 404);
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

// Mints a single-use token (valid 15 minutes, consumed when the socket opens) so the
// browser can talk to ElevenLabs' realtime Scribe WebSocket directly, without ever seeing
// the permanent API key. The browser passes it as the `token` query parameter of the
// socket URL (see src/lib/stt/elevenlabs.ts). The same key as the TTS provider uses.
async function mintLiveToken(signal: AbortSignal): Promise<string> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error("Missing ELEVENLABS_API_KEY");
  }

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "xi-api-key": apiKey },
    signal,
  });

  if (!response.ok) {
    throw new Error(
      `ElevenLabs token request failed (${response.status}): ${await response.text()}`,
    );
  }

  return TokenResponseSchema.parse(await response.json()).token;
}
