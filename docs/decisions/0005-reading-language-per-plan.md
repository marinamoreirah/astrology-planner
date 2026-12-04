# 0005 · The language of the readings belongs to the plan

## Context
The interface switches between English and Portuguese instantly. LLM readings cannot: showing a plan in another language means generating its text again, which costs the user tokens. A plan with a yearly synthesis, 12 months and the weeks and days someone opened can cost about as much to regenerate as it did to create.

## Decision
- Each plan has a reading language, chosen when the plan is created. It defaults to the interface language at that moment.
- Switching the interface language changes labels, dates and navigation only. Readings stay in the plan's language, with a short note saying which language they are in.
- Generating the readings in another language is an explicit action ("Generate readings in English"). Like every action that writes readings, it shows no cost: prices depend on each person's provider and model, so the app never displays them.
- Generated readings are cached per plan, level, period and language, so both versions are kept and switching back is free.
- Regenerating follows the same layers as the first generation: the year and the 12 months right away, weeks and days only when opened.
- Readings are generated natively in the target language, following that language's section of docs/voice.md, instead of being translated.

## Consequences
- The `plans` table stores `reading_locale`; the `interpretations` cache key includes the locale.
- The plan page needs a "readings language" note and the regenerate action (slice 3).
- Nobody spends tokens by accident when trying the other language.
