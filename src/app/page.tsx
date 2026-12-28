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
 *
 * `searchParams` is a promise in this Next version, so it is awaited, and only when there
 * is no cookie, the one case that reads it.
 */
export default async function Page({ searchParams }: PageProps<"/">) {
  const cookieStore = await cookies();
  // With a cookie, `?invite=invalid` is ignored: a cookie from a link that worked
  // earlier wins, because the app then just works. A choice made when the parameter
  // was added; a link that has since been switched off is still caught by the first
  // paid call.
  if (cookieStore.has(LINK_CODE_COOKIE_NAME)) {
    return <LanguageBuddy />;
  }

  // `/i/<code>` sends a code that isn't an active link here with `?invite=invalid`. Any
  // other value, or the parameter given twice (an array), counts as no parameter.
  const { invite } = await searchParams;
  return <NoAccessScreen linkIsInvalid={invite === "invalid"} />;
}
