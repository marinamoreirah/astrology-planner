import "server-only";
import type { LanguageModel } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";

/*
 * The language model that writes the readings, chosen in .env.local (ADR 0006). The person's own key goes
 * straight from this server to the provider they picked; no gateway or other service sits in between.
 */

export const PROVIDERS = {
  anthropic: { keyVar: "ANTHROPIC_API_KEY", defaultModel: "claude-opus-5-5" },
  // OpenAI's lineup changes often, so its model is always named in LLM_MODEL rather than guessed here
  openai: { keyVar: "OPENAI_API_KEY", defaultModel: undefined },
} as const satisfies Record<string, { keyVar: string; defaultModel: string | undefined }>;

export type ProviderId = keyof typeof PROVIDERS;

/** What is missing before readings can be written; the settings page and the plan explain each case. */
export type ProviderProblem = "unknownProvider" | "missingKey" | "missingModel";

export type ProviderConfig = { ok: true; provider: ProviderId; model: string; apiKey: string } | { ok: false; problem: ProviderProblem };

/** Reads the provider settings from the environment without ever exposing the key beyond this module. */
export function providerConfig(env: Record<string, string | undefined> = process.env): ProviderConfig {
  const provider = env.LLM_PROVIDER as ProviderId | undefined;
  if (!provider || !(provider in PROVIDERS)) return { ok: false, problem: "unknownProvider" };
  const { keyVar, defaultModel } = PROVIDERS[provider];
  const apiKey = env[keyVar]?.trim();
  if (!apiKey) return { ok: false, problem: "missingKey" };
  const model = env.LLM_MODEL?.trim() || defaultModel;
  if (!model) return { ok: false, problem: "missingModel" };
  return { ok: true, provider, model, apiKey };
}

export function languageModel(config: Extract<ProviderConfig, { ok: true }>): LanguageModel {
  return config.provider === "anthropic"
    ? createAnthropic({ apiKey: config.apiKey })(config.model)
    : createOpenAI({ apiKey: config.apiKey })(config.model);
}
