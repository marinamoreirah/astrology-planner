import { z } from "zod";
import { LOCALES } from "@/i18n/config";
import { jsonBody } from "@/lib/http";
import { readingFor } from "@/lib/brain/generate";
import { jobSchema } from "@/lib/readings/kinds";

/*
 * POST /api/readings → the reading asked for, written on first request and served from the database after
 * (unless `regenerate` asks for a new one).
 * Generation runs only on the local server, which holds the key; the browser only ever sees the reading.
 */

// Every request names the plan and the language on screen, then the reading by kind (src/lib/readings/kinds.ts);
// `regenerate` writes a new reading even when one is stored
const request = jobSchema({ personId: z.string(), year: z.number().int(), locale: z.enum(LOCALES), regenerate: z.boolean().optional() });

export async function POST(req: Request) {
  const parsed = request.safeParse(await jsonBody(req));
  if (!parsed.success) return Response.json({ problem: "badRequest" }, { status: 400 });
  const { personId, year, locale, regenerate } = parsed.data;
  try {
    const result = await readingFor({ personId, year, locale }, parsed.data, { regenerate });
    if (!result.ok) return Response.json({ problem: result.problem }, { status: result.problem === "notFound" ? 404 : 409 });
    return Response.json({ reading: result.reading, cached: result.cached });
  } catch (error) {
    // The provider failed (network, quota, invalid key) or answered outside the schema; the key never appears here
    console.error("Reading generation failed:", error instanceof Error ? error.message : error);
    return Response.json({ problem: "generationFailed" }, { status: 502 });
  }
}
