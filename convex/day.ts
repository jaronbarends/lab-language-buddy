// A day starts at midnight in the Netherlands, so "tomorrow" in the limit texts is right
// for Jarón and most guests (specs/uitnodigingslinks-en-limieten.md).
const DAY_FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Amsterdam",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** The date in `Europe/Amsterdam` at `timestampMs`, as `YYYY-MM-DD`. */
export function getDayInAmsterdam(timestampMs: number): string {
  const parts = DAY_FORMAT.formatToParts(timestampMs);

  // Read from the parts rather than the formatted string, so the result does not depend
  // on how a locale happens to order or separate them.
  function readPart(type: "year" | "month" | "day"): string {
    const part = parts.find((candidate) => candidate.type === type);
    if (!part) {
      throw new Error(`No ${type} in the formatted date`);
    }
    return part.value;
  }

  return `${readPart("year")}-${readPart("month")}-${readPart("day")}`;
}
