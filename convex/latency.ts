// Spike (spike-guest-access): throwaway functions for measuring what an invite check via Convex adds to a request; never merged.
import {
  internalMutationGeneric,
  mutationGeneric,
  queryGeneric,
  type DataModelFromSchemaDefinition,
  type MutationBuilder,
  type QueryBuilder,
} from "convex/server";
import { v } from "convex/values";

import type schema from "./schema";

// The generic builders, typed with this schema. That is what `./_generated/server`
// exports once `npx convex dev` has run codegen; the spike has to type-check and build
// before that, so it does the typing itself.
type DataModel = DataModelFromSchemaDefinition<typeof schema>;
const query: QueryBuilder<DataModel, "public"> = queryGeneric;
const mutation: MutationBuilder<DataModel, "public"> = mutationGeneric;
const internalMutation: MutationBuilder<DataModel, "internal"> = internalMutationGeneric;

const SPIKE_INVITE_CODE = "spike-test";
// High enough that 20 calls per run, over many runs a day, never hit the limit.
const SPIKE_DAILY_LIMIT = 10_000;

// Baseline: touches no data. Convex caches query results for the same arguments
// (node_modules/convex/docs/functions/query-functions.mdx), so after the first call
// what it measures is the network round trip plus Convex's cache path, not a query run.
export const ping = query({
  args: {},
  handler: async () => {
    return null;
  },
});

// What the real check will do: look the invite up by its index, refuse it when it is
// inactive, expired or over today's limit, and otherwise count the use.
//
// Like every public Convex function, this one can be called by anyone who knows the
// deployment URL. Accepted for the spike (throwaway project, test data); the real
// version must be shielded so only this app's server routes can call it.
export const checkAndCount = mutation({
  args: { code: v.string() },
  handler: async (ctx, { code }) => {
    const invite = await ctx.db
      .query("invites")
      .withIndex("by_code", (q) => q.eq("code", code))
      .unique();
    if (!invite || !invite.active) {
      return { allowed: false, count: 0 };
    }

    // Date.now() is frozen at the start of a mutation, so it is safe here.
    const now = Date.now();
    const inviteHasExpired = invite.expiresAt !== null && invite.expiresAt <= now;
    if (inviteHasExpired) {
      return { allowed: false, count: 0 };
    }

    // The day is the UTC day: not specified for the spike, and the time zone a day
    // belongs to doesn't change what one call costs.
    const day = new Date(now).toISOString().slice(0, 10);
    const usage = await ctx.db
      .query("usage")
      .withIndex("by_code_and_day", (q) => q.eq("code", code).eq("day", day))
      .unique();
    const count = usage?.count ?? 0;
    if (count >= invite.dailyLimit) {
      return { allowed: false, count };
    }

    if (usage) {
      await ctx.db.patch("usage", usage._id, { count: count + 1 });
    } else {
      await ctx.db.insert("usage", { code, day, count: 1 });
    }
    return { allowed: true, count: count + 1 };
  },
});

// Creates the spike's one test invite if it doesn't exist yet. Run it once with
// `npx convex run latency:seed`. Internal rather than public, because nothing but the
// CLI needs it and `npx convex run` can run internal functions.
export const seed = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existingInvite = await ctx.db
      .query("invites")
      .withIndex("by_code", (q) => q.eq("code", SPIKE_INVITE_CODE))
      .unique();
    if (existingInvite) {
      return { created: false };
    }

    await ctx.db.insert("invites", {
      code: SPIKE_INVITE_CODE,
      label: "Latency spike",
      active: true,
      expiresAt: null,
      dailyLimit: SPIKE_DAILY_LIMIT,
    });
    return { created: true };
  },
});
