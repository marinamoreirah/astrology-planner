# AGENTS.md

Guide for coding agents (Claude Code, Cursor, Codex, Copilot, Gemini and others) working in this repository. Humans are welcome too. `CLAUDE.md` and `.cursor/rules` point here, so this is the single source of truth.

## What this project is
**Astro Plan** is an open-source, local-first web app that works like an experienced astrologer:
1. Calculates a natal chart.
2. Finds the most important transits of a target year for that chart (the first plan covers this year until September and the next from October; more years can be added).
3. Shows a calendar that zooms from year to month to week to day, with the transit, its positive and negative impacts, what to watch out for, opportunities, the Moon phases and links to earlier moments of the same cycle.

Everything runs on the user's machine. Interpretations are written by an LLM (Anthropic or OpenAI) using the user's own API key. The UI is available in English and Brazilian Portuguese.

## Current status
See [docs/roadmap.md](docs/roadmap.md). Milestone 0 (design system, i18n, project setup), the screens-and-flows prototype milestones 1 (people and natal chart), 2 (the year's events) and 3 (interpretation) are done. People and readings are stored in SQLite; charts, transits, Moons and the year's techniques come from the engine; readings are written by the person's chosen LLM and stored. Do not start a milestone without the maintainer's go-ahead.

## Helping someone set up (agent playbook)
Follow these steps in order when a person asks you to install, configure or run the project. Explain each step briefly in the person's language.

1. **Check Node:** `node -v` must be 22.13 or newer (`.nvmrc` says 22). If it is older, tell the person how to upgrade (nvm, fnm, Homebrew or the installer from nodejs.org) and stop.
2. **Install:** `npm install`.
3. **Configure:** ask which interface language they want (`en` or `pt-BR`) and which LLM provider (`anthropic` or `openai`). Then:
   - **Never ask the person to paste an API key into the chat**, and never put a key in a command you run. Keys in chat logs or shell history are a leak.
   - Preferred: start the app and let them pick the language, provider, model and key on its first screen (the key field is a password field, written only to `.env.local`). Or ask them to run `npm run setup` in their own terminal; it asks for the key with hidden input.
   - If they cannot use a terminal: run `npm run setup -- --locale <locale> --provider <provider> --yes` yourself, then ask them to open `.env.local` in their editor and paste the key after `ANTHROPIC_API_KEY=` or `OPENAI_API_KEY=`.
   - Where to get a key: Anthropic at console.anthropic.com, OpenAI at platform.openai.com. Mention that usage is billed by the provider.
4. **Verify:** `npm run doctor`. Fix anything marked ✗ before going on. A missing `.env.local`, provider or key is only a warning: the app's first screen asks for them.
5. **Run:** `npm run dev`, then open http://localhost:3000. It opens in the language picked on the first screen (before that, the browser's). The design system lives at `/en/design-system`.

Privacy note to share with the person: birth data and plans stay on their machine. Only the text sent for interpretation goes to the LLM provider they chose.

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Dev server on http://localhost:3000 |
| `npm run setup` | Creates `.env.local` (interactive; `-- --yes` plus flags for agents) |
| `npm run doctor` | Checks Node, dependencies and configuration, including the provider picked in the app; never prints secrets |
| `npm run smoke` | Opens every main page of a running dev server (`SMOKE_URL`, default http://localhost:3000) in the app's saved language, plus the design system in both, and fails on any page error. Read-only |
| `npm run check` | Typecheck + lint + voice check + tests. Run before every commit |
| `npm run try:reading` | Writes ONE real reading with the key in `.env.local` (billed). `READING_LOCALE`, `READING_TRANSIT`, `READING_GOALS=off` change what it writes |
| `npm run eval:free` | Free metrics of the reading eval (repetition, ethics, gender, terms) over every stored reading of the first person's plan, plus the eval's sample. Writes `mockups/eval/free-<label>.html`. Read-only |
| `npm run eval` | The paid round of the reading eval (billed, about 70 judge calls): swap test and rubric over a fixed sample of 23 readings. `EVAL_SOURCE=write` writes the sample with the current code into a copy of the database first; `EVAL_LABEL` names the round. See [docs/research/reading-quality-plan.md](docs/research/reading-quality-plan.md) |
| `npm test` | Unit tests (vitest): engine, repository, validation, city search |
| `npm run typecheck` | Regenerates Next route types, then `tsc --noEmit` |
| `npm run voice` | Scans user-facing copy for banned writing patterns ([docs/voice.md](docs/voice.md)) |
| `npm run build` | Production build |

## Architecture at a glance
Details in [docs/architecture.md](docs/architecture.md).

```
src/
  app/[locale]/          Routes. The root layout lives under the locale segment.
  app/[locale]/(app)/    App screens sharing the header: (screens) for people, glossary and settings, people/[id] for a person's Chart, Year and Calendar. See docs/flows.md
  proxy.ts               Opens every page in the app's saved language, "/" included (Next 16 "proxy", formerly middleware; runs in Node.js)
  i18n/                  Locale config, dictionaries (en is the source of truth), I18nProvider/useI18n
  components/ornaments/  Vector ornaments (fine-line SVG)
  components/ui/         Primitives: Button, Field, OracleCard, Portal, Tabs, Modal, Tooltip...
  components/astro/      Domain components: glyphs, MoonPhase, TransitCard, TransitList, CalendarExplorer, ChartWheel...
  components/app/        App shell: AppHeader, PageMain, StepTitle, QueryLink, Notice, EmptyState, PageSkeleton
  components/people/     PersonForm, PersonCard, PlanAnotherYear
  components/readings/   Writing readings: WriteReadings (the plan's batches), WriteReadingButton, the plan context
  components/settings/   LlmForm (also the first-run card), Usage, DeleteEverything
  components/glossary/   Glossary page body, and GlossaryText: the highlighted terms in readings (GlossaryOff turns it off)
  lib/data.ts            The only data access point for pages (database + engine + forecast)
  lib/db/                SQLite connection and migrations (better-sqlite3)
  lib/people/            Person types, validation, repository and server actions
  lib/places/            Offline city search over src/data/cities.json
  lib/astro/             Engine (time, ephemeris, houses, aspects, natal, transits, sky events, lunations) and vocabulary
  lib/brain/             LLM layer: provider config, prompts (docs/prompts), schemas, facts payload (facts/), interpret calls, generate.ts (cache + voice rewrite)
  lib/readings/          The reading kinds registry (kinds.ts: requests, references, schemas, batches), stored readings (repository.ts) and the usage log (usage.ts)
  lib/settings/          Choices made in the app: language, provider and model, prices, delete everything, and their page data (data.ts). Never the API key
  lib/backup/            Backup file format, export and import
  lib/glossary/          Glossary terms: ids, categories and glyphs (terms.ts), words per locale (terms.<locale>.ts), term finder (highlight.ts)
  lib/voice/             Banned writing patterns (rules.mjs), shared by `npm run voice` and the generated readings; ethics words (ethics.mjs)
  lib/eval/              The reading eval: free metrics, the fixed sample, the LLM judge (swap test, rubric) and its report pages
  lib/forecast/          Scoring, cycle links, the year forecast (year.ts), its calendar in the person's time zone (dates.ts) and its page view (plan-view/); weights in docs/research/transit-scoring.md
  lib/mock/              Sample data for the design system (numbers + per-locale copy)
  lib/format.ts          Locale-aware date formatting
  lib/routes.ts          URLs of a person's areas, and the calendar's zoom and day in the query string
scripts/                 setup, doctor, smoke, voice-check, build-cities (regenerates the GeoNames extract). Plain .mjs modules in src (locales, models, env-text) are shared with them
src/test/                Test fixtures (a sample person) and a mock language model
docs/                    Architecture, roadmap, design system, voice, i18n, decisions (ADRs)
```

Three layers, kept separate on purpose:
1. **Calculation** (`lib/astro`, milestone 1–2): deterministic astronomy. Never ask an LLM for positions or dates.
2. **Forecast logic** (`lib/forecast`, milestone 2): scoring and cycle linking, deterministic.
3. **Interpretation** (`lib/brain`, milestone 3): the LLM turns structured facts into readings, following [docs/voice.md](docs/voice.md). Calls go through the Vercel AI SDK ([ADR 0006](docs/decisions/0006-vercel-ai-sdk.md)); facts never include the name, birth data or place.

## Conventions
- **Language:** code, comments, docs, commit messages and PRs are in English. User-facing text lives only in `src/i18n/dictionaries/*` and in localized content files, never inline in components.
- **i18n:** add every new string to `en.ts` first, then `pt-BR.ts` (TypeScript enforces the same shape). Read it with `const { t } = useI18n()`. See [docs/i18n.md](docs/i18n.md).
- **Design system:** use semantic tokens (`bg-surface`, `text-ink`, `text-primary`, `bg-favorable-soft`...). Never hardcode colors or use raw `--brand-*` variables in components; if a component needs a color that has no token, add a semantic token to `globals.css`. Only the design system page uses `--brand-*` directly, to document the palette. Reuse `OracleCard`, `Portal` and the ornaments before creating new shapes. Rules in [docs/design-system.md](docs/design-system.md).
- **Reuse first:** extend an existing component with a prop before creating a new one; the catalog is in [docs/design-system.md](docs/design-system.md#component-library). Nature colors come only from `NATURE_STYLES`, cascades from `stagger()`, radii and shadows from theme utilities.
- **Visual direction:** 2D, vector, arches and portals, gentle motion. Never a generic SaaS or startup look.
- **Voice:** follow [docs/voice.md](docs/voice.md). Bullets are full sentences; context sits next to every date; no corrective framing, punchlines, emojis or exclamation marks. `npm run voice` must pass.
- **SVG:** round computed coordinates with `r3()` so server and client render identical markup.
- **Client vs server:** components that read the dictionary are client components (`"use client"`). Pages stay server components and pass plain data down.
- **Reading kinds:** every kind is defined once, in `src/lib/readings/kinds.ts`. A new kind adds an entry there and a generator in `src/lib/brain/generate.ts` (TypeScript asks for it); the route, the plan page and backups follow.
- **Data access:** pages read data only through `src/lib/data.ts`. Pages whose content depends on URL params read them inside `<Suspense fallback={<PageSkeleton />}>`, so navigations stay instant.
- **Local-first:** no hosted backend. Data lives in a local SQLite file (see the ADR). Never send birth data anywhere except the chosen LLM provider, and only what the interpretation needs.

## Next.js 16 gotchas
- Read `node_modules/next/dist/docs/` before using an API you are not sure about. This version differs from older training data.
- Middleware is now `src/proxy.ts` exporting `proxy()`.
- `params` is a Promise: `const { locale } = await params`. Use the global `PageProps<"/[locale]/...">` and `LayoutProps` helpers.
- `cacheComponents` is on: client components using `useSearchParams` / `usePathname` need a `<Suspense>` boundary.
- After moving or adding routes, run `npm run typecheck` (it runs `next typegen` first) or the route types go stale.

## Git workflow
- Branch from `main`: `feat/...`, `fix/...`, `docs/...`, `chore/...`.
- **One commit per feature**, using Conventional Commits (`feat(calendar): add week view`).
- **One PR per block of work** (a milestone step or a coherent feature). Fill in the PR template.
- Run `npm run check` and `npm run build` before pushing.

## Definition of done
- `npm run check` and `npm run build` pass.
- The change works in both `/en` and `/pt-BR`, light and dark mode, at phone width (375px) and desktop.
- New user-facing copy exists in both dictionaries and passes `npm run voice`.
- Docs are updated when behavior, setup or architecture changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
