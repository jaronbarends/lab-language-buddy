import { v } from "convex/values";

import { internal } from "./_generated/api";
import { internalMutation, internalQuery } from "./_generated/server";
import { getDayInAmsterdam } from "./day";

/** Rows deleted per run; a run that hits it schedules the next one right away. */
const DELETE_BATCH_SIZE = 500;

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * The calls per link and route on one day, for the dashboard. The day is an argument and
 * not "today", because a query that reads the clock can return a cached result from
 * before midnight (Convex best practices).
 */
export const listUsage = internalQuery({
  args: { day: v.string() },
  handler: async (ctx, args) => {
    if (!DAY_PATTERN.test(args.day)) {
      throw new Error("day must be YYYY-MM-DD");
    }

    // A handful of links, so reading them all is fine.
    const links = await ctx.db.query("links").collect();
    return await Promise.all(
      links.map(async (link) => {
        const rows = await ctx.db
          .query("usage")
          .withIndex("by_link_day_route", (q) =>
            q.eq("linkId", link._id).eq("day", args.day),
          )
          .collect();
        const calls = Object.fromEntries(rows.map((row) => [row.route, row.count]));
        return {
          label: link.label,
          code: link.code,
          linkIsActive: link.linkIsActive,
          calls,
        };
      }),
    );
  },
});

/**
 * Deletes the visitor counts of every day before today. Run every night by `crons.ts`: an
 * IP hash is personal data, so it is only kept for the day it counts (ADR-033).
 */
export const deleteEarlierVisitorUsage = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const today = getDayInAmsterdam(Date.now());
    const rows = await ctx.db
      .query("visitorUsage")
      .withIndex("by_day", (q) => q.lt("day", today))
      .take(DELETE_BATCH_SIZE);

    for (const row of rows) {
      await ctx.db.delete("visitorUsage", row._id);
    }
    if (rows.length === DELETE_BATCH_SIZE) {
      await ctx.scheduler.runAfter(0, internal.usage.deleteEarlierVisitorUsage, {});
    }
    return null;
  },
});
