import "server-only";
import type { LanguageModel } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { defaultModel, isProviderId, PROVIDERS, type ProviderId } from "./models.mjs";

/*
 * The language model that writes the readings (ADR 0006). The provider and model are chosen in Settings, or in
 * .env.local; the key lives only in .env.local. The person's own key goes straight from this server to the
 * provider they picked; no gateway or other service sits in between.
 */

/** The provider and model picked in Settings. Each one left out falls back to .env.local. */
export type LlmChoice = { provider?: ProviderId; model?: string };

/** What is missing before readings can be written; the settings page and the plan explain each case. */
export type ProviderProblem = "unknownProvider" | "missingKey" | "missingModel";

export type ProviderConfig = { ok: true; provider: ProviderId; model: string; apiKey: string } | { ok: false; problem: ProviderProblem };

/**
 * The model a provider writes with: the one picked in Settings, then LLM_MODEL from .env.local, then the
 * provider's default. A model picked for one provider means nothing to another, so the env model only counts
 * with the env provider. Settings and the readings both resolve it here.
 */
export function resolveModel(provider: ProviderId, env: Record<string, string | undefined>, chosen?: string): string | undefined {
  const envModel = provider === env.LLM_PROVIDER ? env.LLM_MODEL?.trim() : undefined;
  return chosen?.trim() || envModel || defaultModel(provider);
}

/** Reads the provider settings, the Settings choice first, without ever exposing the key beyond this module. */
export function providerConfig(env: Record<string, string | undefined> = process.env, choice: LlmChoice = {}): ProviderConfig {
  const provider = choice.provider ?? env.LLM_PROVIDER;
  if (!isProviderId(provider)) return { ok: false, problem: "unknownProvider" };
  const { keyVar } = PROVIDERS[provider];
  const apiKey = env[keyVar]?.trim();
  if (!apiKey) return { ok: false, problem: "missingKey" };
  const model = resolveModel(provider, env, choice.model);
  if (!model) return { ok: false, problem: "missingModel" };
  return { ok: true, provider, model, apiKey };
}

export function languageModel(config: Extract<ProviderConfig, { ok: true }>): LanguageModel {
  return config.provider === "anthropic"
    ? createAnthropic({ apiKey: config.apiKey })(config.model)
    : createOpenAI({ apiKey: config.apiKey })(config.model);
}

/** Whether the key of each provider is set, for the Settings form. Only true or false ever leaves this module. */
export function keysPresent(env: Record<string, string | undefined> = process.env): Record<ProviderId, boolean> {
  return Object.fromEntries(Object.entries(PROVIDERS).map(([id, { keyVar }]) => [id, !!env[keyVar]?.trim()])) as Record<ProviderId, boolean>;
}
