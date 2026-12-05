# 0006 · Vercel AI SDK as the provider layer

## Context
ADR 0003 asks for one interface over Anthropic and OpenAI, with structured JSON output on both. Hosted gateways (OpenRouter, Vercel AI Gateway, Cloudflare AI Gateway) also accept the person's own keys, but they add a third-party service that sees every prompt and usually needs an account. A self-hosted proxy such as LiteLLM keeps data local but is a separate Python service to install and run.

## Decision
- Use the Vercel AI SDK (`ai`, `@ai-sdk/anthropic`, `@ai-sdk/openai`) as a library inside the local Next server. It does not depend on Vercel hosting.
- Calls go straight from the person's machine to the provider they chose, with their key from `.env.local`.
- Structured output uses `generateText` with `Output.object` and the zod schemas in `src/lib/brain/schemas.ts`.
- `src/lib/brain/provider.ts` is the only place that reads keys. The provider and model come from Settings (stored in SQLite) or else from `LLM_PROVIDER` / `LLM_MODEL`; `src/lib/brain/models.mjs` lists the providers, their key variables and suggested models, for the app and the setup and doctor scripts alike; `resolveModel` in `provider.ts` is the one place that picks the model. The Anthropic default is `claude-opus-5-5`; OpenAI has no default, so a model must be named.
- Tests use the SDK's `MockLanguageModelV4`, so CI never calls a real API.

## Consequences
- Switching provider is one environment variable; the prompts and schemas are shared.
- A hosted gateway can be added later as one more provider entry, for the optional hosted deploy in the roadmap, without touching prompts or callers.
- Package versions are pinned exactly and upgraded on purpose, since the SDK moves quickly.
