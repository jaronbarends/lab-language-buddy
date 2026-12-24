import { cookies } from "next/headers";

import { LanguageBuddy } from "@/components/language-buddy";
import { NoAccessScreen } from "@/components/no-access-screen/no-access-screen";
import { LINK_CODE_COOKIE_NAME } from "@/lib/access/link-code-cookie";

/**
 * Without a link cookie the guest gets the screen that says how to get in, before
 * choosing a language for nothing (PDR-023). Only whether the cookie is there is checked,
 * not whether its link is valid: that would be a call to Convex on every page load, and
 * a link that has been switched off is caught by the first paid call instead.
 *
 * Here, on the server, because the cookie is `HttpOnly`: the browser's JavaScript can't
 * read it. Reading cookies makes this page render per request rather than at build time.
 */
export default async function Page() {
  const cookieStore = await cookies();
  if (!cookieStore.has(LINK_CODE_COOKIE_NAME)) {
    return <NoAccessScreen />;
  }

  return <LanguageBuddy />;
}
