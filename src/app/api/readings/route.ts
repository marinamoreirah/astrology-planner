import { z } from "zod";
import { jsonBody } from "@/lib/http";
import { daySummary, monthSummary, periodTheme, transitReading, weekSummary, yearSummary } from "@/lib/brain/generate";

/*
 * POST /api/readings → the reading asked for, written on first request and served from the database after
 * (unless `regenerate` asks for a new one).
 * Generation runs only on the local server, which holds the key; the browser only ever sees the reading.
 */

// Every request names the plan; `regenerate` writes a new reading even when one is stored
const plan = { personId: z.string(), year: z.number().int(), regenerate: z.boolean().optional() };
const request = z.discriminatedUnion("kind", [
  z.object({ ...plan, kind: z.literal("transit"), ref: z.string() }),
  z.object({ ...plan, kind: z.literal("year") }),
  z.object({ ...plan, kind: z.literal("month"), month: z.number().int() }),
  z.object({ ...plan, kind: z.literal("period"), index: z.number().int().min(0) }),
  z.object({ ...plan, kind: z.literal("week"), start: z.string() }),
  z.object({ ...plan, kind: z.literal("day"), date: z.string() }),
]);

function readingFor(r: z.infer<typeof request>, options: { regenerate?: boolean }) {
  switch (r.kind) {
    case "transit":
      return transitReading(r.personId, r.year, r.ref, options);
    case "year":
      return yearSummary(r.personId, r.year, options);
    case "period":
      return periodTheme(r.personId, r.year, r.index, options);
    case "month":
      return monthSummary(r.personId, r.year, r.month, options);
    case "week":
      return weekSummary(r.personId, r.year, r.start, options);
    case "day":
      return daySummary(r.personId, r.year, r.date, options);
  }
}

export async function POST(req: Request) {
  const parsed = request.safeParse(await jsonBody(req));
  if (!parsed.success) return Response.json({ problem: "badRequest" }, { status: 400 });
  const r = parsed.data;
  const options = { regenerate: r.regenerate };
  try {
    const result = await readingFor(r, options);
    if (!result.ok) return Response.json({ problem: result.problem }, { status: result.problem === "notFound" ? 404 : 409 });
    return Response.json({ reading: result.reading, cached: result.cached });
  } catch (error) {
    // The provider failed (network, quota, invalid key) or answered outside the schema; the key never appears here
    console.error("Reading generation failed:", error instanceof Error ? error.message : error);
    return Response.json({ problem: "generationFailed" }, { status: 502 });
  }
}
