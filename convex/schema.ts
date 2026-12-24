import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

import { paidRouteValidator } from "./validators";

/**
 * The invitation links and how much they are used (ADR-033, PDR-022). A day is a date in
 * `Europe/Amsterdam`, as `YYYY-MM-DD` (see `day.ts`), so the string order is the date
 * order.
 */
export default defineSchema({
  /**
   * One row per invitation link. The numbers can be changed per link in the dashboard,
   * without a deploy:
   *
   * - `dailyLimit` is N: the calls per paid route per day, for the whole link.
   * - `visitorDailyLimit` is the same per visitor, or `null` for a link without one. Only
   *   the public link has one.
   * - `conversationTurnLimit` is K: the chat calls one conversation may have.
   *
   * Pause a link with `linkIsActive: false`, never with a limit of 0. A refusal sends the
   * limit it hit to the client, and `RefusalSchema` in `src/lib/chat-schema.ts` only
   * accepts a positive whole number there, so a 0 ends as an ordinary failure instead of
   * the text from PDR-023. That holds for `visitorDailyLimit`, for `conversationTurnLimit`
   * (from the second chat call of a conversation on) and for `dailyLimit` on a link
   * without a `visitorDailyLimit`. On a link with one, a `dailyLimit` of 0 is refused as
   * `sharedDailyLimit`, which carries no number.
   */
  links: defineTable({
    code: v.string(),
    label: v.string(),
    linkIsActive: v.boolean(),
    dailyLimit: v.number(),
    visitorDailyLimit: v.nullable(v.number()),
    conversationTurnLimit: v.number(),
  }).index("by_code", ["code"]),

  /** The calls a link made to one route on one day. Kept, so usage can be looked back on. */
  usage: defineTable({
    linkId: v.id("links"),
    day: v.string(),
    route: paidRouteValidator,
    count: v.number(),
  }).index("by_link_day_route", ["linkId", "day", "route"]),

  /**
   * The same per visitor, only for links with a `visitorDailyLimit`. `visitorKey` is an
   * HMAC of the visitor's IP address made on our server; the address itself never gets
   * here. A cron job deletes the rows of earlier days every night (`crons.ts`).
   */
  visitorUsage: defineTable({
    linkId: v.id("links"),
    day: v.string(),
    visitorKey: v.string(),
    route: paidRouteValidator,
    count: v.number(),
  })
    .index("by_link_day_visitor_route", ["linkId", "day", "visitorKey", "route"])
    .index("by_day", ["day"]),
});
