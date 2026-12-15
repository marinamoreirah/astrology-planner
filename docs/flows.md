# Screens and flows

Every screen lives under `src/app/[locale]/`. App screens share the `(app)` route group, which adds the header (`AppHeader`). The app's own screens sit in `(app)/(screens)`, one centered column; a person's screens sit in `(app)/people/[id]`, whose layout adds `PersonBar`: back to People, the name and the person's three areas (Chart, Year, Calendar). URLs are built by `src/lib/routes.ts`. Pages read data only through `src/lib/data.ts`. People, charts and year plans are real (local database, engine and forecast). The plan shows the facts at once and the written readings as they exist: a card offers to write the readings still missing, each transit without a reading offers to write it, each written reading (a transit, the year with its two themes, a month, a week, a day) offers to be written again, the week view offers its summary and a summary for each of its days, the day view shows its own summary, the advice the month and week tie to it and, apart from the major events, the day's fast contacts under "Also today", and a missing key or model shows what to set instead. The app never shows costs: they depend on each person's provider and model.

## Screens

| Route | Screen | What it shows |
|---|---|---|
| `/` | People | Everyone the app keeps, or an empty state with "Add a person" |
| `/people/new` | New person | Birth details form: name, date, time and how sure the person is of it, city, house system, goals for the year |
| `/people/[id]` | Chart area | Birth details, a warning when the birth time is approximate or unknown, the planned years, a portal to plan another year (from last year to five ahead, never before the birth) and the natal chart |
| `/people/[id]/edit` | Edit person | The same form, filled in |
| `/people/[id]/[year]` | Year area | The year's title between arrows to the neighbouring planned years, the theme of the year with its key dates, and the key transits as a timeline or a list. Every date opens its day in the calendar |
| `/people/[id]/[year]/calendar` | Calendar area | The year down to one day. `?view=year\|month\|week\|day&day=yyyy-mm-dd` holds the zoom and the chosen day, so the back button and shared links work. The bar shows the period between arrows (and the keyboard's side arrows), Today when today falls in the year, and the zoom tabs. The year shows the long transits as a timeline or the twelve months; month and week show their summary portal first (offering to write it while missing), then the grid or the list; the day shows its portal and reading, then its week as a strip |
| `/glossary` | Glossary | Every term the readings use, by category, with a search and a link per term (`#trine`). In readings, terms carry a highlighter stroke that opens a short definition; Settings turns it off |
| `/settings` | Settings | Language, theme, the provider, model and API key that write the readings (the key field is write-only), usage per day with total and average per reading, data export, import and delete everything |
| `/design-system` | Design system | The living component catalog (outside the app shell) |
| anything else | Not found | A portal with a way back to People |

## Main flow

```mermaid
flowchart LR
  People -->|Add a person| New[New person]
  New -->|Save| Person
  People -->|Open| Person
  Person -->|Edit| Edit[Edit person] -->|Save| Person
  Person -->|Open the year| Year[Year area]
  Year -->|Open the reading| Reading[Full reading modal]
  Year -->|A date, a band, See in the calendar| Calendar[Calendar area]
  Calendar -->|Zoom, arrows, a day| Calendar
```

## States every screen handles
- **Loading:** pages that depend on the URL (a person, a plan) read it inside `<Suspense>` with `PageSkeleton`, so navigation is instant and the content streams in.
- **Not found:** an unknown person or year calls `notFound()`, which renders `(app)/not-found.tsx`.
- **Empty:** the people list shows `EmptyState` when nobody has been added.
- **Uncertain birth time:** the person page shows a `Notice` that explains what is less reliable.
- **Phone width:** the header keeps the brand and the theme, and People, Glossary and Settings fold into a menu (☰). A person's areas move to a bar at the bottom. The language lives in Settings at every width.
- **First run:** `/` opens People, which first asks only for the language (saved in SQLite; from then on the proxy opens every page in it, so the URL and the readings always follow the app's language). Next, until a provider is picked, a card asks for the provider, model and API key. Settings has the same choices.
- **One language:** every screen and every reading follows the app's language. Readings are stored per language, so switching shows the readings already written in that language and offers to write the rest.
- **API key:** typed in a password field, written by the server into `.env.local` (mode 600) and into its own environment. It never comes back to the browser; the field only says whether a key is saved. Without one, the plan page shows a warning `Notice` instead of the write button.
- **Writing a plan's readings:** the year, its parts, the key transits and the months always go first. A segmented choice adds the weeks, or the weeks and days, to the same batch; whatever is left out can be written later, from the same card or from where the reading shows.
- **Usage:** each reading written adds a row (rewrites too). The cost is tokens times the prices per million tokens typed in Settings; without prices the view shows tokens.
- **Delete everything:** a confirmation modal, then every person, plan, reading, setting and usage row is deleted, the file is vacuumed and the API keys in `.env.local` are cleared, the language with the rest. The app opens on the first run again.

## What changes in each slice
- **Slice 1 (people and natal chart), done:** the form saves to SQLite, the people list and person page read from it, and the chart comes from the engine.
- **Slice 2 (the year's events), done:** the plan page and calendar get real transits, Moons and eclipses, still without LLM text.
- **Slice 3 (interpretation):** summaries and readings come from the LLM, with loading and error states for generation.
