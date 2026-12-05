# 0003 · Bring your own LLM: Anthropic or OpenAI

## Context
Interpretations need a strong language model. Users of an open-source project will have different accounts and preferences, and the maintainer should not pay for their usage.

## Decision
- The user picks a provider in `.env.local` (`LLM_PROVIDER=anthropic|openai`) and supplies their own key. `LLM_MODEL` optionally overrides the default model. Since the LLM settings work, the provider and model can also be picked in the app (they win over `.env.local`); the key still lives only in `.env.local`.
- A provider interface in `src/lib/brain` hides the SDK differences (built on the Vercel AI SDK, [ADR 0006](0006-vercel-ai-sdk.md)). Both providers must support structured JSON output that matches our schemas.
- The LLM only interprets structured facts from the forecast layer. It never calculates positions or dates.
- Keys are read only on the server. Agents must never ask for keys in chat or pass them as command-line flags (`npm run setup` refuses them).

## Consequences
- Prompts and schemas must work on both providers; tests run against a mock model, not live APIs.
- Default model names live in one place and are updated as providers release new models.
