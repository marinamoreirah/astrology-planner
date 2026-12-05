import "server-only";
import type { Db } from "@/lib/db";

/*
 * The usage log: one row per reading the LLM wrote, rewrites included, kept apart from the readings so the
 * counts survive a reading being replaced or its person being deleted. Settings multiplies the tokens by the
 * prices the person typed in.
 */

export type ReadingUsage = { inputTokens: number; outputTokens: number };

export function logUsage(db: Db, entry: { kind: string; model: string } & ReadingUsage) {
  db.prepare("INSERT INTO usage (kind, model, input_tokens, output_tokens) VALUES (@kind, @model, @inputTokens, @outputTokens)").run(entry);
}

/** Readings written and tokens used per day on this computer's clock, oldest first. */
export type UsageDay = { day: string; readings: number; inputTokens: number; outputTokens: number };

export function usageByDay(db: Db): UsageDay[] {
  return db
    .prepare(
      `SELECT date(created_at, 'localtime') AS day, count(*) AS readings, sum(input_tokens) AS inputTokens, sum(output_tokens) AS outputTokens
       FROM usage GROUP BY day ORDER BY day`,
    )
    .all() as UsageDay[];
}
