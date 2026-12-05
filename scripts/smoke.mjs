#!/usr/bin/env node
// Walks every screen of the running app once and fails when one does not render. Pages open in the language saved
// in the app (the proxy moves the others there), so the app's screens are checked in that language and the design
// system, which opens in either, in both. Switch the language in Settings to check the screens in the other one.
//
//   npm run dev          (in another terminal)
//   npm run smoke        (or: SMOKE_URL=http://localhost:3001 npm run smoke)
//
// Read-only: it only loads pages, so it never changes people, plans, readings or settings. It checks what the
// server renders: the status, Next's error page, and errors streamed from inside a Suspense boundary. Errors
// that only happen in the browser need the browser check in the pull request's verification steps.

const BASE = process.env.SMOKE_URL ?? "http://localhost:3000";
const LOCALES = (await import("../src/i18n/locales.mjs")).LOCALES;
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
  // A page moved to another language was not checked in this one
  const landed = new URL(res.url).pathname;
  // A part that fails inside a Suspense boundary still answers 200: React streams a switch to client rendering
  // ($RX) carrying the error's digest or message, so that marker counts as a failure too. A bare $RX("B:0","")
  // is not an error: a prerendered page leaves a part that reads the query string (useSearchParams) to the browser
  const streamed = html.match(/server rendering errored:\\n\\n([^"\\]+)/)?.[1];
  const failedBoundary = html.split("$RX(").length - 1 > (html.match(/\$RX\("[^"]*",""\)/g)?.length ?? 0);
  const broken = !res.ok || html.includes('id="__next_error__"') || failedBoundary;
  if (broken) failures++;
  const moved = landed !== new URL(BASE + path).pathname ? ` → ${landed}` : "";
  console.log(`${broken ? "✗" : "✓"} ${res.status} ${path}${moved}${streamed ? ` (${streamed})` : ""}`);
  return { html, landed };
}

// "/" lands in the app's language, or in the browser's before the first run picks one
const appLocale = (await visit("/")).landed.split("/")[1];
for (const locale of LOCALES) await visit(`/${locale}/design-system`);

/** Every screen in the app's language: People, Settings, Glossary, the person form, then the first person's areas. */
async function appScreens(locale) {
  const { html: home } = await visit(`/${locale}`);
  for (const page of ["settings", "glossary", "people/new"]) await visit(`/${locale}/${page}`);

  const person = home.match(new RegExp(`/${locale}/people/([0-9a-f-]{36})`))?.[1];
  if (!person) return console.log(`· No person on /${locale} (or the first run is showing); person screens skipped`);
  const { html: chart } = await visit(`/${locale}/people/${person}`);
  const year = chart.match(new RegExp(`/${locale}/people/${person}/(\\d{4})`))?.[1];
  if (!year) return;
  await visit(`/${locale}/people/${person}/${year}`);
  for (const view of VIEWS) await visit(`/${locale}/people/${person}/${year}/calendar?view=${view}&day=${year}-03-10`);
}

await appScreens(appLocale);

console.log(failures ? `\n${failures} screen(s) failed.` : "\nEvery screen rendered.");
process.exit(failures ? 1 : 0);
