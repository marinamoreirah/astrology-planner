import { z } from "zod";
import { jsonBody } from "@/lib/http";
import { monthSummary, periodTheme, transitReading, yearSummary } from "@/lib/brain/generate";

/*
 * POST /api/readings → the reading asked for, written on first request and served from the database after.
 * Generation runs only on the local server, which holds the key; the browser only ever sees the reading.
 */

const request = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("transit"), personId: z.string(), year: z.number().int(), ref: z.string() }),
  z.object({ kind: z.literal("year"), personId: z.string(), year: z.number().int() }),
  z.object({ kind: z.literal("month"), personId: z.string(), year: z.number().int(), month: z.number().int() }),
  z.object({ kind: z.literal("period"), personId: z.string(), year: z.number().int(), index: z.number().int().min(0) }),
]);

export async function POST(req: Request) {
  const parsed = request.safeParse(await jsonBody(req));
  if (!parsed.success) return Response.json({ problem: "badRequest" }, { status: 400 });
  const r = parsed.data;
  try {
    const result =
      r.kind === "transit"
        ? await transitReading(r.personId, r.year, r.ref)
        : r.kind === "year"
          ? await yearSummary(r.personId, r.year)
          : r.kind === "period"
            ? await periodTheme(r.personId, r.year, r.index)
            : await monthSummary(r.personId, r.year, r.month);
    if (!result.ok) return Response.json({ problem: result.problem }, { status: result.problem === "notFound" ? 404 : 409 });
    return Response.json({ reading: result.reading, cached: result.cached });
  } catch (error) {
    // The provider failed (network, quota, invalid key) or answered outside the schema; the key never appears here
    console.error("Reading generation failed:", error instanceof Error ? error.message : error);
    return Response.json({ problem: "generationFailed" }, { status: 502 });
  }
}
