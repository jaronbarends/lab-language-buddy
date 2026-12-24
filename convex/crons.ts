import { cronJobs } from "convex/server";

import { internal } from "./_generated/api";

const crons = cronJobs();

// Cron times are UTC. 02:xx UTC is 03:xx or 04:xx in Amsterdam, so the day the counts
// belong to has always ended there. The minute is left to Convex, which spreads the runs.
crons.daily(
  "delete visitor usage of earlier days",
  { hourUTC: 2 },
  internal.usage.deleteEarlierVisitorUsage,
);

export default crons;
