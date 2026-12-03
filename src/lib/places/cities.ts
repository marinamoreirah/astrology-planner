import "server-only";
import type { City } from "@/lib/people/types";
import rows from "@/data/cities.json";

/*
 * Offline birth-place search over the GeoNames cities15000 extract (CC BY 4.0), built by
 * scripts/build-cities.mjs. Rows are [name, asciiName, region, country, lat, lon, timeZone, population],
 * sorted by population. The file only ever loads on the server.
 */
type Row = [string, string, string, string, number, number, string, number];

const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

// Folded names, computed once per server process
const index = (rows as Row[]).map((r) => ({ row: r, key: fold(r[1] || r[0]) }));

const toCity = ([name, , region, country, lat, lon, tz]: Row): City => ({ name, region, country, lat, lon, tz });

/** Cities whose name starts with the query, then cities that contain it; each group most populous first. */
export function searchCities(query: string, limit = 8): City[] {
  const q = fold(query);
  if (q.length < 2) return [];
  const starts: Row[] = [];
  const contains: Row[] = [];
  for (const { row, key } of index) {
    if (key.startsWith(q)) starts.push(row);
    else if (contains.length < limit && key.includes(q)) contains.push(row);
    if (starts.length >= limit) break;
  }
  return [...starts, ...contains].slice(0, limit).map(toCity);
}
