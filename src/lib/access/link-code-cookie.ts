/**
 * The cookie that holds the code of the invitation link someone came in through (ADR-033).
 * `/i/<code>` sets it (`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`). `src/app/page.tsx`
 * reads only whether it is there; the check in the paid routes reads its value. Nothing
 * server-only is imported here, so client code can import this module too.
 */
export const LINK_CODE_COOKIE_NAME = "link_code";

/** One year of 365 days. */
export const LINK_CODE_COOKIE_MAX_AGE_SECONDS = 365 * 24 * 60 * 60;
