# Roadmap

Each milestone ships as one or more PRs, one per block of work. A milestone starts only after the maintainer approves the previous one.

## Milestone 0: foundations ✅
- Design system: brand, tokens, ornaments, primitives and astro components, documented at `/[locale]/design-system`.
- Voice guide and `npm run voice` checker.
- Internationalization: English and Brazilian Portuguese.
- Agent-ready repository: AGENTS.md, setup and doctor scripts, ADRs, CI.

## Screens and flows ✅
- Navigable prototype of every screen with sample data: people, person, new and edit, year plan, settings, not found. See [flows.md](flows.md).

## Milestone 1: people and natal chart ✅
- Local SQLite database and repository layer; create, edit and delete people.
- Birth form with offline city search (GeoNames extract) and historical time zones (Luxon).
- Calculation engine: positions, houses (Placidus and whole sign), aspects, retrogrades.
- Chart page: wheel, positions table, aspects.
- Tests against reference charts (planets within 1′, angles within 0.1°) and against Brazilian daylight-saving history.

## Milestone 2: the year's events ✅
- ✅ Transit search with exact times and multiple passes, stations, ingresses (`lib/astro/search.ts`, `transits.ts`, `sky.ts`).
- ✅ Lunations and eclipses (checked against NASA tables, e.g. the total solar eclipse of 2027-08-02) (`lib/astro/lunations.ts`).
- ✅ Secondary progressions, solar return, annual profection (`lib/astro/techniques.ts`).
- ✅ Scoring and cycle linking (2024–2028 window), grounded in [research/transit-scoring.md](research/transit-scoring.md) (`lib/forecast/scoring.ts`, `cycles.ts`).
- ✅ Year view and calendar fed by real data, before any LLM text (`lib/forecast/year.ts`, `plan-view/`). Cards show the facts; the written readings and the month and week summaries arrive with milestone 3.

## Milestone 3: interpretation ✅
- ✅ Provider interface for Anthropic and OpenAI on the Vercel AI SDK; model configurable in `.env.local` ([ADR 0006](decisions/0006-vercel-ai-sdk.md)).
- ✅ Methodology prompt plus docs/voice.md, with structured JSON output (`lib/brain`).
- ✅ Readings stored in SQLite and generated on demand through `POST /api/readings` (`lib/brain/generate.ts`): transits, the year and each month. The plan page offers to write its first batch (the year, the key transits and the months), and each other transit offers its own reading when opened.
- ✅ Voice check on generated text, with one rewrite when it fails (`lib/voice/rules.mjs`, shared with `npm run voice`).

## Milestone 4: polish
- ✅ LLM-written summaries for each week and each day, on demand; advice the month and week summaries tie to a date shows on that day.
- ✅ The rhythm of each day: the fast planets' contacts to personal points (the lord of the year marked) and the Moon's sign and natal house, in the day view and in the facts of week and day summaries (`lib/astro/contacts.ts`).
- ✅ Export and import of people, plans and written readings as JSON (`lib/backup`, `/api/backup`), from Settings or a person's page.
- Reading quality: an eval first, ethics guardrails and the form of address, the engine reading the chart (rulerships, IC and Descendant, clusters, Mars, the main event of each day), a reviewed table of meanings, one story for the year passed down to months, weeks and days, prompts and examples per level, quiet days without a model call. Planned in [research/reading-quality-plan.md](research/reading-quality-plan.md); the first review is kept in [research/reading-quality.md](research/reading-quality.md).
- Printable year summary.
- Accessibility and performance pass.

## Later
- Optional storage adapters for syncing across devices (for example Postgres).
- Optional hosted deploy with access protection.
- More languages.
