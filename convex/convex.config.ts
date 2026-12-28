import { defineApp } from "convex/server";
import { v } from "convex/values";

// Declared rather than read from `process.env`, so a deployment without the secret fails
// at deploy time instead of turning every call away at runtime (Convex best practices).
const app = defineApp({
  env: {
    // The secret the check requires as its `secret` argument (ADR-033). Also set in Vercel,
    // for our server only; never in a NEXT_PUBLIC_ variable.
    CONVEX_CHECK_SECRET: v.string(),
  },
});

export default app;
