// Spike (spike-guest-access): throwaway schema for measuring an invite check via Convex; never merged.
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  invites: defineTable({
    code: v.string(),
    label: v.string(),
    active: v.boolean(),
    expiresAt: v.union(v.number(), v.null()),
    dailyLimit: v.number(),
  }).index("by_code", ["code"]),
  usage: defineTable({
    code: v.string(),
    // YYYY-MM-DD
    day: v.string(),
    count: v.number(),
  }).index("by_code_and_day", ["code", "day"]),
});
