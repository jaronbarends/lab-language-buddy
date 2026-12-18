// Spike (spike-guest-access): measures what one Convex call adds to a request from this app; never merged.
import { setTimeout as wait } from "node:timers/promises";

import { ConvexHttpClient } from "convex/browser";
import { anyApi } from "convex/server";

import { errorResponse } from "@/lib/chat-request";

// The paced mode runs for about half a minute (four pauses of 6 s plus five calls).
// Without this export the limit is whatever the deployment platform sets, so the route
// states its own.
export const maxDuration = 60;

// No `export const dynamic`: route handlers are not cached by default; the build lists this route as ƒ.

const BURST_SAMPLE_COUNT = 20;
const PACED_ROUND_COUNT = 5;
// Longer than the 4 s that Node's fetch keeps an idle connection open by default
// (undici's `keepAliveTimeout`, read in the undici 7.16.0 bundled with Node 24.12.0), so
// each round opens a new connection, like a real request a conversation turn after the
// previous one. Unless Convex answers with a `Keep-Alive: timeout=N` header: undici then
// keeps the connection for N s minus 2 s. Whether it does has not been checked.
const PACED_PAUSE_MS = 6_000;
const SPIKE_INVITE_CODE = "spike-test";

// Mirrors the return value of `checkAndCount` in convex/latency.ts. Without
// `convex/_generated` the `anyApi` references are untyped, so the route states it.
type CheckResult = { allowed: boolean; count: number };

type TimedResult<T> = { result: T; ms: number };

type LatencySummary = {
  samples: number[];
  min: number;
  median: number;
  p90: number;
  max: number;
};

export async function GET(request: Request) {
  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!convexUrl) {
    return errorResponse("NEXT_PUBLIC_CONVEX_URL is not set", 500);
  }

  const pacedModeWasRequested = new URL(request.url).searchParams.get("paced") === "1";

  try {
    const measurement = pacedModeWasRequested
      ? await measurePaced(convexUrl)
      : await measureBurst(convexUrl);

    return Response.json({
      region: process.env.VERCEL_REGION ?? "local",
      convexHost: new URL(convexUrl).host,
      ...measurement,
    });
  } catch (error) {
    // Unlike the app's own routes, the spike returns the message: it carries no secret
    // (the deployment URL is public), and it says what to fix, such as functions that
    // were never pushed. A seed that was never run doesn't end up here: `checkAndCount`
    // then returns `allowed: false`, and the route answers 200 with
    // `allChecksWereAllowed: false`.
    console.error("Convex latency measurement failed:", error);
    const message = error instanceof Error ? error.message : String(error);
    return errorResponse(`The Convex latency measurement failed: ${message}`, 500);
  }
}

// Back to back over one client: after the first call, the samples reuse a warm
// keep-alive connection, so they leave out the TCP and TLS setup that a real request
// pays after a pause. The paced mode measures that.
async function measureBurst(convexUrl: string) {
  // A fresh client per request: ConvexHttpClient is stateful (it queues mutations)
  // and its docs warn against sharing it between requests.
  const client = new ConvexHttpClient(convexUrl);

  const firstPing = await timeCall(() => client.query(anyApi.latency.ping));
  const pings = await timeCallRepeatedly(() => client.query(anyApi.latency.ping));
  const checks = await timeCallRepeatedly<CheckResult>(() =>
    client.mutation(anyApi.latency.checkAndCount, { code: SPIKE_INVITE_CODE }),
  );

  return {
    firstPingMs: roundMs(firstPing.ms),
    ping: summarizeLatency(pings.map((ping) => ping.ms)),
    checkAndCount: summarizeLatency(checks.map((check) => check.ms)),
    allChecksWereAllowed: checks.every((check) => check.result.allowed),
  };
}

// One check per round, with a pause between rounds that outlasts the idle connection,
// as the real check runs once per user request. The pause is not part of a sample.
async function measurePaced(convexUrl: string) {
  const checks: TimedResult<CheckResult>[] = [];
  for (let roundIndex = 0; roundIndex < PACED_ROUND_COUNT; roundIndex++) {
    if (roundIndex > 0) {
      await wait(PACED_PAUSE_MS);
    }

    // A new client per round, as the real route creates one per request. The client
    // doesn't own the connection (it calls the process's shared fetch), so it is the
    // pause, not the new client, that makes the connection new.
    const client = new ConvexHttpClient(convexUrl);
    checks.push(
      await timeCall<CheckResult>(() =>
        client.mutation(anyApi.latency.checkAndCount, { code: SPIKE_INVITE_CODE }),
      ),
    );
  }

  return {
    pacedCheckAndCount: summarizeLatency(checks.map((check) => check.ms)),
    allChecksWereAllowed: checks.every((check) => check.result.allowed),
  };
}

async function timeCall<T>(call: () => Promise<T>): Promise<TimedResult<T>> {
  const start = performance.now();
  const result = await call();
  return { result, ms: performance.now() - start };
}

// One call after the other, never in parallel: each sample is one request's worth of
// waiting, which is what the real check adds to a route.
async function timeCallRepeatedly<T>(call: () => Promise<T>): Promise<TimedResult<T>[]> {
  const timedResults: TimedResult<T>[] = [];
  for (let callIndex = 0; callIndex < BURST_SAMPLE_COUNT; callIndex++) {
    timedResults.push(await timeCall(call));
  }
  return timedResults;
}

function summarizeLatency(samples: number[]): LatencySummary {
  const sortedSamples = [...samples].sort((a, b) => a - b);
  return {
    samples: samples.map(roundMs),
    min: roundMs(sortedSamples[0]),
    median: roundMs(getMedian(sortedSamples)),
    p90: roundMs(getNearestRankPercentile(sortedSamples, 90)),
    max: roundMs(sortedSamples[sortedSamples.length - 1]),
  };
}

// For an even count, the mean of the two middle values.
function getMedian(sortedSamples: number[]): number {
  const middleIndex = Math.floor(sortedSamples.length / 2);
  if (sortedSamples.length % 2 === 1) {
    return sortedSamples[middleIndex];
  }
  return (sortedSamples[middleIndex - 1] + sortedSamples[middleIndex]) / 2;
}

// Nearest-rank method: the smallest sample that at least `percentile` percent of the
// samples are less than or equal to. With 20 samples, p90 is the 18th; with the paced
// mode's 5, it is the 5th, so p90 equals max there.
function getNearestRankPercentile(sortedSamples: number[], percentile: number): number {
  const rank = Math.ceil((percentile / 100) * sortedSamples.length);
  return sortedSamples[Math.max(rank, 1) - 1];
}

function roundMs(ms: number): number {
  return Math.round(ms * 10) / 10;
}
