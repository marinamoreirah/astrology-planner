#!/usr/bin/env node
// Builds src/data/cities.json from GeoNames (https://www.geonames.org, CC BY 4.0).
//
// 1. Download and unzip into a folder of your choice:
//      https://download.geonames.org/export/dump/cities15000.zip   (cities with 15,000+ people)
//      https://download.geonames.org/export/dump/admin1CodesASCII.txt  (state and region names)
// 2. Run: node scripts/build-cities.mjs <folder>
//
// Each row of the output is [name, asciiName, region, country, lat, lon, timeZone, population].
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2];
if (!dir) {
  console.error("Usage: node scripts/build-cities.mjs <folder with cities15000.txt and admin1CodesASCII.txt>");
  process.exit(1);
}

const regions = new Map();
for (const line of readFileSync(join(dir, "admin1CodesASCII.txt"), "utf8").split("\n")) {
  const [code, name] = line.split("\t");
  if (code) regions.set(code, name);
}

const rows = [];
for (const line of readFileSync(join(dir, "cities15000.txt"), "utf8").split("\n")) {
  const f = line.split("\t");
  if (f.length < 18) continue;
  const [, name, asciiName, , lat, lon, , , country, , admin1, , , , population, , , tz] = f;
  rows.push([
    name,
    asciiName === name ? "" : asciiName, // stored only when it differs, to keep the file small
    regions.get(`${country}.${admin1}`) ?? "",
    country,
    Math.round(Number(lat) * 1e4) / 1e4,
    Math.round(Number(lon) * 1e4) / 1e4,
    tz,
    Number(population),
  ]);
}
rows.sort((a, b) => b[7] - a[7]); // most populous first, so search results come out ranked

writeFileSync("src/data/cities.json", JSON.stringify(rows));
console.log(`Wrote ${rows.length} cities to src/data/cities.json`);
