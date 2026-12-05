#!/usr/bin/env node
// Walks every screen of the running app once, in both languages, and fails when one does not render.
//
//   npm run dev          (in another terminal)
//   npm run smoke        (or: SMOKE_URL=http://localhost:3001 npm run smoke)
//
// Read-only: it only loads pages, so it never changes people, plans, readings or settings. It checks what the
// server renders: the status, Next's error page, and errors streamed from inside a Suspense boundary. Errors
// that only happen in the browser need the browser check in the pull request's verification steps.

const BASE = process.env.SMOKE_URL ?? "http://localhost:3000";
const LOCALES = ["en", "pt-BR"];
const VIEWS = ["year", "month", "week", "day"];

let failures = 0;

async function visit(path) {
  let res;
  try {
    res = await fetch(BASE + path, { redirect: "follow" });
  } catch {
    console.error(`✗ Cannot reach ${BASE}. Start the app with npm run dev first.`);
    process.exit(1);
  }
  const html = await res.text();
  // A part that fails inside a Suspense boundary still answers 200: React streams a switch to client rendering
  // ($RX) carrying the error, so that marker counts as a failure too
  const streamed = html.match(/server rendering errored:\\n\\n([^"\\]+)/)?.[1];
  const broken = !res.ok || html.includes('id="__next_error__"') || html.includes("$RX(");
  if (broken) failures++;
  console.log(`${broken ? "✗" : "✓"} ${res.status} ${path}${streamed ? ` (${streamed})` : ""}`);
  return html;
}

await visit("/");
for (const locale of LOCALES) {
  const home = await visit(`/${locale}`);
  for (const page of ["settings", "glossary", "people/new", "design-system"]) await visit(`/${locale}/${page}`);

  // The first person on the People page, if any, with each of their areas and every calendar zoom
  const person = home.match(new RegExp(`/${locale}/people/([0-9a-f-]{36})`))?.[1];
  if (!person) {
    console.log(`· No person on /${locale} (or the first run is showing); person screens skipped`);
    continue;
  }
  const chart = await visit(`/${locale}/people/${person}`);
  const year = chart.match(new RegExp(`/${locale}/people/${person}/(\\d{4})`))?.[1];
  if (!year) continue;
  await visit(`/${locale}/people/${person}/${year}`);
  for (const view of VIEWS) await visit(`/${locale}/people/${person}/${year}/calendar?view=${view}&day=${year}-03-10`);
}

console.log(failures ? `\n${failures} screen(s) failed.` : "\nEvery screen rendered.");
process.exit(failures ? 1 : 0);
