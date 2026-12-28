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
 * cookie and the visitor lands on `/`. Any other code (unknown, or switched off) sets
 * nothing, leaves a cookie that is already there alone, and lands on `/?invite=invalid`,
 * so a guest without a cookie is told the link didn't work rather than shown the screen
 * for someone who never had one. With a cookie, `/` shows the app either way. Counts
 * nothing. When the check cannot be asked (a missing env var, Convex down) it throws, and
 * Next answers 500.
 *
 * Both redirects are relative, so behind the ngrok tunnel the phone stays on the tunnel's
 * host.
 */
export async function GET(
  _request: NextRequest,
  context: RouteContext<"/i/[code]">,
) {
  const { code } = await context.params;

  if (!(await linkCodeIsActive(code))) {
    redirect("/?invite=invalid");
  }

  (await cookies()).set(LINK_CODE_COOKIE_NAME, code, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: LINK_CODE_COOKIE_MAX_AGE_SECONDS,
  });
  redirect("/");
}
