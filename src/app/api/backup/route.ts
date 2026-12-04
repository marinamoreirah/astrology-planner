import { db } from "@/lib/db";
import { jsonBody } from "@/lib/http";
import { backupSchema, exportBackup, importBackup } from "@/lib/backup";

/*
 * GET /api/backup[?personId=…] → a JSON file with everyone, or one person, to keep or move elsewhere.
 * POST /api/backup with that file → writes it into the database and says how much came in.
 */

export function GET(req: Request) {
  const personId = new URL(req.url).searchParams.get("personId") ?? undefined;
  const backup = exportBackup(db(), personId);
  if (personId && !backup.people.length) return Response.json({ problem: "notFound" }, { status: 404 });
  const date = backup.exportedAt.slice(0, 10);
  return new Response(JSON.stringify(backup, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="astrology-planner-${date}.json"`,
    },
  });
}

export async function POST(req: Request) {
  const parsed = backupSchema.safeParse(await jsonBody(req));
  if (!parsed.success) return Response.json({ problem: "invalidFile" }, { status: 400 });
  return Response.json(importBackup(db(), parsed.data));
}
