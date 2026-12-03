import { searchCities } from "@/lib/places/cities";

/** GET /api/cities?q=sao → up to 8 matching birth places. */
export function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  return Response.json(searchCities(q));
}
