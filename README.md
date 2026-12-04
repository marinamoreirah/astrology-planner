# Astrology Planner

An open-source, local-first astrology planner. It calculates your natal chart, finds the transits that matter most for your year, and lays them out in a calendar you can zoom from the whole year down to a single day. Each transit comes with its positive and negative impacts, what to watch out for, opportunities, the Moon phases and links to earlier moments of the same cycle.

Interpretations are written by the LLM of your choice (Anthropic or OpenAI) with your own API key. Everything else runs on your machine. The interface is available in **English** and **Brazilian Portuguese**.

> **Status:** early development. The design system, internationalization and project setup are done ([roadmap](docs/roadmap.md)). Chart calculation, the local database and AI interpretations are next.

## Quick start with a coding agent
Open this folder in Claude Code, Cursor, Codex or a similar agent and say:

> Set up this project for me.

The agent follows the playbook in [AGENTS.md](AGENTS.md): it checks your Node version, installs dependencies, asks for your language and LLM provider, runs a health check and starts the app. It will ask you to enter your API key in your own terminal or editor, never in the chat.

## Manual quick start
Requirements: Node 22.13 or newer.

```bash
npm install
```

```bash
npm run setup
```

```bash
npm run doctor
```

```bash
npm run dev
```

Then open http://localhost:3000. The app picks English or Portuguese from your browser; you can switch at any time. The design system is at http://localhost:3000/en/design-system.

## Your data and your key
- Birth details, plans and readings stay on your computer (a local SQLite file in `data/`). You can keep plans for several people, and export a backup file from Settings to keep them safe or move them to another computer.
- Your API key lives in `.env.local`, which git ignores, and only the local server reads it.
- Only the text needed for an interpretation is sent to the LLM provider you chose, and that usage is billed to your account.

## How it works
Calculation, forecasting and interpretation are separate layers. Planet positions and dates come from an astronomy library, never from the LLM. The LLM only turns structured facts into readable text, following a written voice guide. See [docs/architecture.md](docs/architecture.md).

## Documentation
- [AGENTS.md](AGENTS.md): setup playbook, conventions and commands (for agents and humans)
- [docs/architecture.md](docs/architecture.md): layers, data flow and folders
- [docs/flows.md](docs/flows.md): every screen and how they connect
- [docs/roadmap.md](docs/roadmap.md): milestones and status
- [docs/design-system.md](docs/design-system.md): colors, type, shapes, motion and components
- [docs/voice.md](docs/voice.md): how the app writes, in English and Portuguese
- [docs/i18n.md](docs/i18n.md): adding text or a new language
- [docs/decisions](docs/decisions): architecture decision records
- [CONTRIBUTING.md](CONTRIBUTING.md): branches, commits and pull requests

## A note on astrology
This is a tool for reflection and planning. Its readings describe tendencies, not certainties, and they are not medical, legal or financial advice.

## License
[MIT](LICENSE). City data comes from [GeoNames](https://www.geonames.org/) (cities with 15,000+ people), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
