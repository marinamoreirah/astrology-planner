# 0004 · Locale route segment with typed dictionaries

## Context
The app must work in English and Brazilian Portuguese, with room for more languages. Next.js 16 recommends a locale segment with the root layout inside it.

## Decision
- Routes live under `src/app/[locale]/`, prerendered for each locale with `generateStaticParams`.
- `src/proxy.ts` keeps every page in the language picked in the app (stored in SQLite; the proxy runs in Node.js and reads it). Before one is picked, unprefixed paths follow `Accept-Language`, falling back to `NEXT_PUBLIC_DEFAULT_LOCALE`. The design system opens in either language.
- UI text lives in TypeScript dictionaries. `en.ts` defines the `Dictionary` type; other locales must match it, so missing keys fail the typecheck. Date formatting functions live in the dictionaries too.
- No i18n library: two languages and plain objects do not need one.

## Consequences
- Components that show text are client components using `useI18n()`.
- Adding a language touches a known list of files ([docs/i18n.md](../i18n.md)).
