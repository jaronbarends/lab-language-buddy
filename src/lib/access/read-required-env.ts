/**
 * The value of a server env var the access check cannot work without. A missing one
 * throws instead of returning `undefined`, so a misconfigured deployment refuses every
 * paid call rather than letting one through unchecked (ADR-033).
 */
export function readRequiredEnv(
  name:
    | "CONVEX_URL"
    | "CONVEX_CHECK_SECRET"
    | "VISITOR_HASH_SECRET"
    | "CONVERSATION_TOKEN_SECRET",
): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name}`);
  }
  return value;
}
