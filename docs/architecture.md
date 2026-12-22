# Architecture

## Goals
- **Local-first.** One command starts everything on the user's machine. No hosted backend, no accounts.
- **Accurate.** Astronomical facts come from deterministic code, tested against published ephemerides.
- **Readable.** Interpretations sound like an experienced astrologer, in the user's language.
- **Bring your own model.** Anthropic or OpenAI, chosen in `.env.local`.

## Stack
| Concern | Choice | Notes |
|---|---|---|
| App | Next.js 16 (App Router), React 19, TypeScript | Runs locally with `npm run dev` |
| Styling | Tailwind CSS 4 with semantic tokens | See [design-system.md](design-system.md) |
| UI primitives | Radix UI | Tabs, Dialog, Tooltip |
| Ephemeris | `astronomy-engine` (MIT) | Milestone 1. Accuracy ≈ 1 arcminute, pure JS ([ADR 0002](decisions/0002-ephemeris-astronomy-engine.md)) |
| Time zones | Luxon + IANA tz database | Milestone 1. Handles historical daylight-saving changes |
| Places | Offline GeoNames extract | Milestone 1. No geocoding API needed |
| Storage | Local SQLite file | Milestone 1 ([ADR 0001](decisions/0001-local-first-sqlite.md)) |
| LLM | Anthropic or OpenAI via a provider interface | Milestone 3 ([ADR 0003](decisions/0003-llm-provider-agnostic.md)) |
| i18n | Locale route segment + typed dictionaries | [ADR 0004](decisions/0004-i18n-locale-routing.md), [i18n.md](i18n.md) |

## Three layers

```
 birth data ─► 1. CALCULATION ─► 2. FORECAST LOGIC ─► 3. INTERPRETATION ─► UI
              lib/astro          lib/forecast         lib/brain
              deterministic      deterministic        LLM, structured output
```

1. **Calculation** (`src/lib/astro`): planet positions and speeds, houses (Placidus and whole sign), natal aspects, transit search (daily sampling plus bisection for exact times), retrograde stations, sign and house ingresses, lunations and eclipses, secondary progressions, the solar return nearest each birthday and annual profection.
2. **Forecast logic** (`src/lib/forecast`):
   - **Scoring** weighs each event by the transiting planet's class (outer planets first), the natal point's importance (Sun, Moon, angles and the chart ruler first), the aspect type, how close the orb is, the number of passes, and whether the point is activated by the profection, solar return or progressions. Fast planets (the Moon, Sun, Mercury, Venus) are never scored: their contacts to personal points set the rhythm of days and weeks, shown in the day view and sent with week and day facts. The year is split at the birthday, because the profection and the solar return both run from one birthday to the next: each part has its own lord and return, and a transit counts them only when it perfects within that part. The weights and their sources are in [research/transit-scoring.md](research/transit-scoring.md).
   - **The plan's year** runs from 1 January to 31 December in the person's time zone, not in UTC, and every event sits on its civil date there (`forecast/dates.ts`). The plan page's view (`forecast/plan-view/`) and the facts sent to the LLM (`brain/facts/`) read dates through that module, so both place each event on the same day.
   - **Cycle linking** gives each transit a `cycleId` (transiting planet + aspect + natal point) and connects every pass of the cycle (the search starts two years either side of the plan's year and widens until every cycle active in it fits, so a cycle keeps the same id in every plan it runs through), the parent cycle (for example a Saturn square to the earlier Saturn conjunction), eclipses on the same nodal axis and lunations that reactivate the degree. This is where "connections with earlier moments" come from.
3. **Interpretation** (`src/lib/brain`): the LLM receives only structured facts from layer 2 plus the person's own goals for the year. It returns JSON matching a schema (title, summary, positive impacts, negative impacts, watch out, opportunities, connections). It never calculates. A methodology prompt and [voice.md](voice.md) define how it writes.

**Measuring reading quality** (`src/lib/eval`): changes to the facts or the prompts are measured before they merge ([research/reading-quality-plan.md](research/reading-quality-plan.md)). `npm run eval:free` counts repetition, ethics words, gendered words and astrological terms over every stored reading, with no model call. `npm run eval` (billed) runs an LLM judge over a fixed sample of 23 readings: a swap test (which of two charts was the reading written for, with its astrological terms hidden) and a rubric (specificity, verifiability, story, ethics, clarity). With `EVAL_SOURCE=write` it first writes the sample with the current code into a copy of the database, so stored readings are never touched. Pages go to `mockups/eval/`, which git ignores, since they quote the person's readings.

## Generation and caching
Writing every day of a year at once would be slow and expensive, so readings are written in batches the person starts from the plan page (the registry in `src/lib/readings/kinds.ts`):
- The base: the year, its two periods, the key transits and the 12 months.
- The weeks, or the weeks and the days, when the person asks for them. A single missing reading can also be written from where it shows.
- Every reading is stored in the local database, keyed by person, plan year, language, kind and reference, with the engine version. Opening a stored reading costs nothing; one stored by an older engine version counts as missing.
- The app has one language, picked on the first run and changed in Settings ([ADR 0005](decisions/0005-reading-language-per-plan.md), superseded). Readings follow it and stay stored per language: switching back shows what was written in that language, and the rest is offered for writing, which the provider bills.

## Data model
- `people`: name, birth date and time, time precision (exact, approximate, unknown), place, time zone, goals.
- `plans`: one per person and year. A new person's first plan covers this year until September and the next one from October; more years, from last year to five ahead and never before the birth, are added from the person's Chart area (`src/lib/plans.ts`).
- `readings`: LLM output per person, plan year, language, kind (year, period, transit, month, week, day) and reference, with the engine version, model and tokens used. Editing a person's birth data, place, house system or goals discards their readings; a new name keeps them.
- `settings`: the choices made in the app: language, provider, model and prices. The API key is never stored here; it lives in `.env.local`.
- `usage`: the tokens each written reading used, by day, for the Usage view in Settings.

Natal charts are not stored: the engine recomputes them on each request in a few milliseconds (`ENGINE_VERSION` in `lib/astro/natal.ts` marks calculation changes, so readings stored by an older engine count as missing). Forecasts are not stored either: the last few stay in memory while readings are written.

A person can have several plans (one per year). Backups (`src/lib/backup`) export people, plans and readings as one JSON file with a format version; importing writes all of it in one transaction and replaces a person already present with the same id.

## Request flow
- Pages under `src/app/[locale]` are server components. They load data through `src/lib/data.ts` and pass plain objects to client components. Screens and flows are mapped in [flows.md](flows.md).
- Pages that depend on URL params read them inside `<Suspense>` with a skeleton, which keeps client navigations instant (Next 16 instant navigations).
- Interpretation requests go to route handlers under `src/app/api`, which read the API key from the server environment. The key never reaches the browser.
- `src/proxy.ts` only handles locale redirects: every page opens in the language saved in the app.

## Time and uncertainty
- Birth time precision changes what can be trusted. With an approximate time, houses, angles and the Moon get a low-confidence flag. With an unknown time, the chart is drawn for noon and the reading leaves houses out.
- All dates in the UI are civil dates in the person's time zone.

## Regression checks
- `npm test` pins the deterministic layers with snapshots (`src/lib/forecast/snapshots.test.ts`: the plan view, the facts sent to the LLM for every kind of reading, and the readings still to write; `backup.test.ts`: the backup format). A refactor must leave them unchanged; a snapshot that changes on purpose is named in the PR.
- `src/app/api/readings/route.test.ts` covers the readings route's answers (200, 400, 404, 409) with a mock model, so no test calls a provider.
- `npm run smoke` opens every main page of a running dev server at every calendar zoom, and fails on a page error, including one streamed inside a Suspense boundary. Pages open in the app's saved language (the design system in both), so switch the language in Settings and run it again to check the other one. It only reads.
