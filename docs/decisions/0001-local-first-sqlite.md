# 0001 · Local-first with a SQLite file

## Context
The app is open source and meant to be cloned and run by individuals, often with help from a coding agent. People want to keep plans for more than one person (family, friends, clients). A hosted backend (Supabase, a cloud Postgres) adds accounts, keys and network setup that most users do not need, and it moves birth data off their machine.

## Decision
- Run 100% locally for now. No hosted backend and no deploy target in the docs.
- Store data in a single SQLite file (`DATABASE_PATH`, default `./data/astrology.db`, git-ignored).
- Access the database only through a small repository layer (`src/lib/db`), so a Postgres adapter can be added later without touching the UI.
- Driver: `better-sqlite3`, chosen in milestone 1. It is synchronous, mature and ships prebuilt binaries for current Node versions. `node:sqlite` was set aside because it still prints an experimental warning on some Node versions.
- Schema changes are numbered migrations tracked with SQLite's `user_version`.

## Consequences
- Setup is `npm install` plus `npm run setup`. Nothing else to install or run.
- Data never leaves the machine except for the text sent to the chosen LLM provider.
- No sync across devices yet. Export and import as JSON (milestone 4) cover backups.
- A future hosted mode must add access protection, because a public instance would spend the owner's API key.
