import type { Batch, MissingJobs, ReadingJob } from "./kinds";

/*
 * The write card's choices. Kept apart from the registry, with type-only imports, because the card runs in the
 * browser and the registry carries zod and the reading schemas, which the browser never needs.
 */

/** What the write card can offer: the base, then the base with the weeks, then with the days too. */
export type WriteChoice = { scope: Batch; jobs: ReadingJob[] };

/**
 * The choices worth offering, each adding readings to the one before: a choice that writes nothing, or nothing more
 * than the one before it, is left out. Once the base is written the weeks and days can still be added; with
 * nothing missing there is no choice at all.
 */
export function writeChoices(missing: MissingJobs): WriteChoice[] {
  const choices: WriteChoice[] = [
    { scope: "base", jobs: missing.base },
    { scope: "weeks", jobs: [...missing.base, ...missing.weeks] },
    { scope: "days", jobs: [...missing.base, ...missing.weeks, ...missing.days] },
  ];
  return choices.filter((c, i) => c.jobs.length > (i === 0 ? 0 : choices[i - 1].jobs.length));
}
