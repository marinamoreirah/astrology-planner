# Contributing

Thanks for helping. Read [AGENTS.md](AGENTS.md) first: it holds the conventions for code, design, copy and i18n, and it applies to people as much as to coding agents.

## Workflow
1. Open or pick an issue, or describe the change in a draft PR.
2. Branch from `main` using a prefix: `feat/`, `fix/`, `docs/`, `chore/`, `refactor/`.
3. Make **one commit per feature**, with [Conventional Commits](https://www.conventionalcommits.org): `feat(calendar): add week view`, `fix(tabs): keep the arch continuous`, `docs: explain the setup flow`.
4. Open **one PR per block of work**: a milestone step or a coherent feature. Fill in the template.
5. Before pushing, run:

```bash
npm run check
```

```bash
npm run build
```

CI runs the same checks on every PR.

## What reviewers look for
- The change works in `/en` and `/pt-BR`, light and dark mode, at 375px and on desktop.
- User-facing text lives in the dictionaries (both languages) and follows [docs/voice.md](docs/voice.md).
- Colors, shapes and motion come from the design system ([docs/design-system.md](docs/design-system.md)).
- Astronomical facts come from the engine. The LLM never calculates positions or dates.
- Significant decisions get a short ADR in [docs/decisions](docs/decisions).

## Adding a language
See [docs/i18n.md](docs/i18n.md). A new language needs a UI dictionary, localized sample copy and a section in the voice guide.
