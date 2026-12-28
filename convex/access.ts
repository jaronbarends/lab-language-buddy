import { v, type Infer } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import { env, mutation, type MutationCtx } from "./_generated/server";
import { getDayInAmsterdam } from "./day";
import { paidRouteValidator, refusalValidator } from "./validators";

type PaidRoute = Infer<typeof paidRouteValidator>;
type Refusal = Infer<typeof refusalValidator>;

const checkResultValidator = v.union(
  v.object({ outcome: v.literal("allowed"), linkId: v.id("links") }),
  v.object({ outcome: v.literal("refused"), refusal: refusalValidator }),
  // A conversation token signed for another link than the cookie's. Not a refusal a guest
  // is shown: the route answers it like a forged token.
  v.object({ outcome: v.literal("conversationOfOtherLink") }),
);

type CheckResult = Infer<typeof checkResultValidator>;

/** The usage a call is checked against, read once and counted on afterwards. */
type UsageToday = {
  day: string;
  linkUsage: Doc<"usage"> | null;
  /** Only for a link with a limit per visitor. */
  visitor: { visitorKey: string; usage: Doc<"visitorUsage"> | null } | null;
};

/**
 * The only public function, and it only works with `secret` equal to
 * `CONVEX_CHECK_SECRET`, which only our server knows (ADR-033). Everything else is
 * internal.
 *
 * - With a `route`, it checks in one transaction that the link exists and is active, that
 *   the daily limit of that route has not been reached (and the one per visitor, for a
 *   link that has one), and, when a `conversation` with a `turn` is given, that the turn
 *   is still under the link's K. Only then does it count the call.
 * - Without a `route` it only checks the link, for `/i/<code>`, and counts nothing.
 *
 * `conversation.linkId` is the link the conversation token was signed for; a token of
 * another link is turned away before anything is counted. `turn` is the number of chat
 * calls in the chain so far: the chat route passes it, the evaluation does not.
 */
export const check = mutation({
  args: {
    secret: v.string(),
    code: v.string(),
    route: v.optional(paidRouteValidator),
    visitorKey: v.optional(v.string()),
    conversation: v.optional(
      v.object({ linkId: v.string(), turn: v.optional(v.number()) }),
    ),
  },
  returns: checkResultValidator,
  handler: async (ctx, args): Promise<CheckResult> => {
    await requireCheckSecret(args.secret);

    const link = await ctx.db
      .query("links")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .unique();
    if (link === null) {
      return refused({ reason: "noAccess" });
    }
    if (!link.linkIsActive) {
      return refused({ reason: "linkInactive" });
    }
    if (args.conversation && args.conversation.linkId !== link._id) {
      return { outcome: "conversationOfOtherLink" };
    }
    if (args.route === undefined) {
      return { outcome: "allowed", linkId: link._id };
    }

    const usageToday = await readUsageToday(ctx, link, args.route, args.visitorKey);
    // The daily limit goes first. Where N equals K, as on a guest's personal link (30 and
    // 30), the call after K turns of one conversation also hits the daily limit, and a
    // new conversation would not get past that one.
    const refusal =
      findDailyLimitRefusal(link, usageToday) ??
      findConversationTurnRefusal(link, args.conversation?.turn);
    if (refusal) {
      return refused(refusal);
    }

    await countCall(ctx, link._id, args.route, usageToday);
    return { outcome: "allowed", linkId: link._id };
  },
});

function refused(refusal: Refusal): CheckResult {
  return { outcome: "refused", refusal };
}

async function requireCheckSecret(secret: string): Promise<void> {
  const expectedSecret = env.CONVEX_CHECK_SECRET;
  // An empty secret would match an empty argument.
  if (expectedSecret.length === 0) {
    throw new Error("CONVEX_CHECK_SECRET is empty");
  }
  if (!(await secretsMatch(secret, expectedSecret))) {
    throw new Error("Not allowed");
  }
}

/**
 * Compares in constant time. The default runtime has no `timingSafeEqual`, so both sides
 * are hashed first: the digests always have the same length, and the loop looks at every
 * byte whatever the first difference is.
 */
async function secretsMatch(given: string, expected: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [givenDigest, expectedDigest] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(given)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const givenBytes = new Uint8Array(givenDigest);
  const expectedBytes = new Uint8Array(expectedDigest);

  let difference = 0;
  for (let index = 0; index < expectedBytes.length; index++) {
    difference |= givenBytes[index] ^ expectedBytes[index];
  }
  return difference === 0;
}

async function readUsageToday(
  ctx: MutationCtx,
  link: Doc<"links">,
  route: PaidRoute,
  visitorKey: string | undefined,
): Promise<UsageToday> {
  const day = getDayInAmsterdam(Date.now());
  const linkUsage = await ctx.db
    .query("usage")
    .withIndex("by_link_day_route", (q) =>
      q.eq("linkId", link._id).eq("day", day).eq("route", route),
    )
    .unique();

  if (link.visitorDailyLimit === null) {
    return { day, linkUsage, visitor: null };
  }

  // Our server sends a key whenever the request has a readable address; without one, a
  // limit per visitor cannot be kept, so the call fails rather than going through
  // uncounted.
  if (visitorKey === undefined) {
    throw new Error("This link has a limit per visitor, so the check needs a visitorKey");
  }
  const visitorUsage = await ctx.db
    .query("visitorUsage")
    .withIndex("by_link_day_visitor_route", (q) =>
      q
        .eq("linkId", link._id)
        .eq("day", day)
        .eq("visitorKey", visitorKey)
        .eq("route", route),
    )
    .unique();
  return { day, linkUsage, visitor: { visitorKey, usage: visitorUsage } };
}

/**
 * On a link with a limit per visitor, the visitor's own limit goes first: when both are
 * reached, the guest is told the number that applies to them.
 */
function findDailyLimitRefusal(
  link: Doc<"links">,
  usageToday: UsageToday,
): Refusal | null {
  const linkCount = usageToday.linkUsage?.count ?? 0;
  if (link.visitorDailyLimit === null) {
    return linkCount >= link.dailyLimit
      ? { reason: "dailyLimit", limit: link.dailyLimit }
      : null;
  }

  const visitorCount = usageToday.visitor?.usage?.count ?? 0;
  if (visitorCount >= link.visitorDailyLimit) {
    return { reason: "dailyLimit", limit: link.visitorDailyLimit };
  }
  if (linkCount >= link.dailyLimit) {
    return { reason: "sharedDailyLimit" };
  }
  return null;
}

/**
 * `turn` is the number of chat calls the conversation has had, so the call being checked
 * would be turn + 1: with K = 3, the fourth call is the first one turned away.
 */
function findConversationTurnRefusal(
  link: Doc<"links">,
  turn: number | undefined,
): Refusal | null {
  if (turn === undefined || turn < link.conversationTurnLimit) {
    return null;
  }
  return { reason: "conversationTurnLimit", limit: link.conversationTurnLimit };
}

async function countCall(
  ctx: MutationCtx,
  linkId: Id<"links">,
  route: PaidRoute,
  usageToday: UsageToday,
): Promise<void> {
  const { day, linkUsage, visitor } = usageToday;
  if (linkUsage === null) {
    await ctx.db.insert("usage", { linkId, day, route, count: 1 });
  } else {
    await ctx.db.patch("usage", linkUsage._id, { count: linkUsage.count + 1 });
  }

  if (visitor === null) {
    return;
  }
  if (visitor.usage === null) {
    await ctx.db.insert("visitorUsage", {
      linkId,
      day,
      visitorKey: visitor.visitorKey,
      route,
      count: 1,
    });
    return;
  }
  await ctx.db.patch("visitorUsage", visitor.usage._id, {
    count: visitor.usage.count + 1,
  });
}
