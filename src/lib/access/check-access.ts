import { ConvexHttpClient } from "convex/browser";
import type { FunctionArgs, FunctionReturnType } from "convex/server";
import type { NextRequest } from "next/server";

import { errorResponse, refusalResponse } from "@/lib/chat-request";

import { api } from "../../../convex/_generated/api";
import { LINK_CODE_PATTERN } from "../../../convex/validators";
import { LINK_CODE_COOKIE_NAME } from "./link-code-cookie";
import { readRequiredEnv } from "./read-required-env";
import { createVisitorKey } from "./visitor-key";

// Server only: reads CONVEX_CHECK_SECRET. Never import this from client code.

type CheckArgs = FunctionArgs<typeof api.access.check>;
type CheckResult = FunctionReturnType<typeof api.access.check>;

/** The routes with their own daily counter: the STT token, chat, evaluation and TTS. */
export type PaidRoute = NonNullable<CheckArgs["route"]>;

/**
 * What the conversation token says, for the check: the link it was signed for, and the
 * number of chat calls so far. Only the chat route passes `turn`.
 */
export type ConversationForCheck = NonNullable<CheckArgs["conversation"]>;

export type AccessCheckResult =
  | { ok: true; linkId: string }
  | { ok: false; response: Response };

/**
 * The one call at the top of every paid route, before anything goes to the provider
 * (ADR-033). It reads the link code from the cookie, makes the visitor key and asks the
 * check in Convex, which counts the call if it lets it through. Otherwise it returns the
 * response to send: a refusal, a 400 for a conversation of another link, or a 500 when
 * the check itself fails. It never lets a call through without the check.
 */
export async function checkAccess(
  request: NextRequest,
  route: PaidRoute,
  conversation?: ConversationForCheck,
): Promise<AccessCheckResult> {
  // No cookie, or one that could never be a code: refused without asking Convex.
  const code = request.cookies.get(LINK_CODE_COOKIE_NAME)?.value;
  if (!code || !LINK_CODE_PATTERN.test(code)) {
    return { ok: false, response: refusalResponse({ reason: "noAccess" }) };
  }

  let result: CheckResult;
  try {
    result = await runCheck({
      code,
      route,
      // Made on every call, also for a link without a limit per visitor, and sent as soon
      // as the request has a readable address (`createVisitorKey` returns `undefined`
      // without a usable `x-forwarded-for`, and Convex then leaves the field out): what
      // kind of link the code is only becomes known in the check itself. Convex stores
      // the key only for a link with a `visitorDailyLimit` (`readUsageToday` in
      // `convex/access.ts`), and the IP address itself never leaves our server.
      visitorKey: createVisitorKey(request.headers),
      conversation,
    });
  } catch (error) {
    // A missing env var or a Convex that is down. Logged here, so the routes' own catch
    // stays about their provider.
    console.error("Access check failed:", error);
    return { ok: false, response: errorResponse("The access check failed", 500) };
  }

  if (result.outcome === "allowed") {
    return { ok: true, linkId: result.linkId };
  }
  if (result.outcome === "conversationOfOtherLink") {
    // A validly signed token, but issued under another link than the one in the cookie,
    // for instance after opening a second invitation link mid-conversation. Answered like
    // a forged token: nothing was counted, and the conversation cannot go on.
    return {
      ok: false,
      response: errorResponse(
        "previousInteractionId belongs to another invitation link",
        400,
      ),
    };
  }
  return { ok: false, response: refusalResponse(result.refusal) };
}

/**
 * Whether `code` is a link that exists and is active, for `/i/<code>`. Counts nothing.
 * Throws when the check cannot be asked.
 */
export async function linkCodeIsActive(code: string): Promise<boolean> {
  if (!LINK_CODE_PATTERN.test(code)) {
    return false;
  }
  const result = await runCheck({ code });
  return result.outcome === "allowed";
}

function runCheck(args: Omit<CheckArgs, "secret">): Promise<CheckResult> {
  // One client per call: the client keeps state, and its docs warn against sharing it
  // between requests on a server.
  const client = new ConvexHttpClient(readRequiredEnv("CONVEX_URL"));
  return client.mutation(api.access.check, {
    ...args,
    secret: readRequiredEnv("CONVEX_CHECK_SECRET"),
  });
}
