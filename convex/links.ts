import { v } from "convex/values";

import { internal } from "./_generated/api";
import { internalAction, internalMutation } from "./_generated/server";
import { LINK_CODE_PATTERN } from "./validators";

// Managing links: internal functions, run from the dashboard or `npx convex run`, never
// callable from outside (ADR-033).

/** 16 random bytes, which is 22 characters of base64url. */
const RANDOM_CODE_BYTES = 16;

const linkNumbersArgs = {
  dailyLimit: v.number(),
  /** Leave it out for a link without a limit per visitor. */
  visitorDailyLimit: v.optional(v.number()),
  conversationTurnLimit: v.number(),
};

/**
 * Creates a link and returns its code. Without a `code` it gets a random one, as a
 * personal link should; the public link gets its readable code (`portfolio`) passed in.
 *
 * An action, not a mutation, because only actions get real randomness: a mutation's
 * random numbers come from a seed Convex fixes so it can rerun the function, and the docs
 * do not say how unguessable that seed is.
 */
export const createLink = internalAction({
  args: {
    label: v.string(),
    code: v.optional(v.string()),
    ...linkNumbersArgs,
  },
  returns: v.string(),
  handler: async (ctx, args): Promise<string> => {
    const code = args.code ?? createRandomCode();
    await ctx.runMutation(internal.links.insertLink, { ...args, code });
    return code;
  },
});

function createRandomCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(RANDOM_CODE_BYTES));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

export const insertLink = internalMutation({
  args: {
    label: v.string(),
    code: v.string(),
    ...linkNumbersArgs,
  },
  returns: v.id("links"),
  handler: async (ctx, args) => {
    if (!LINK_CODE_PATTERN.test(args.code)) {
      throw new Error(`A code must match ${LINK_CODE_PATTERN}`);
    }
    requirePositiveInteger("dailyLimit", args.dailyLimit);
    requirePositiveInteger("conversationTurnLimit", args.conversationTurnLimit);
    if (args.visitorDailyLimit !== undefined) {
      requirePositiveInteger("visitorDailyLimit", args.visitorDailyLimit);
    }

    const existingLink = await ctx.db
      .query("links")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .unique();
    if (existingLink !== null) {
      throw new Error(`A link with code "${args.code}" already exists`);
    }

    return await ctx.db.insert("links", {
      code: args.code,
      label: args.label,
      linkIsActive: true,
      dailyLimit: args.dailyLimit,
      visitorDailyLimit: args.visitorDailyLimit ?? null,
      conversationTurnLimit: args.conversationTurnLimit,
    });
  },
});

// The guest is shown these numbers, and the client only accepts a positive integer there.
function requirePositiveInteger(name: string, value: number): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new Error(`${name} must be a positive integer, got ${value}`);
  }
}

/** Switches a link on or off; off takes effect at the next call (ADR-033). */
export const setLinkActive = internalMutation({
  args: { code: v.string(), linkIsActive: v.boolean() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const link = await ctx.db
      .query("links")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .unique();
    if (link === null) {
      throw new Error(`No link with code "${args.code}"`);
    }
    await ctx.db.patch("links", link._id, { linkIsActive: args.linkIsActive });
    return null;
  },
});
