import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { linkCodeIsActive } from "@/lib/access/check-access";
import {
  LINK_CODE_COOKIE_MAX_AGE_SECONDS,
  LINK_CODE_COOKIE_NAME,
} from "@/lib/access/link-code-cookie";

/**
 * An invitation link (ADR-033). A code of a link that exists and is active is put in the
 * cookie; any other code sets nothing and leaves a cookie that is already there alone.
 * Either way the visitor lands on `/`, which shows the app with a cookie and the screen
 * that asks for the invitation link without one. Counts nothing. When the check cannot
 * be asked (a missing env var, Convex down) it throws, and Next answers 500.
 */
export async function GET(
  _request: NextRequest,
  context: RouteContext<"/i/[code]">,
) {
  const { code } = await context.params;

  if (await linkCodeIsActive(code)) {
    (await cookies()).set(LINK_CODE_COOKIE_NAME, code, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: LINK_CODE_COOKIE_MAX_AGE_SECONDS,
    });
  }

  // A relative redirect, so behind the ngrok tunnel the phone stays on the tunnel's host.
  redirect("/");
}
