/*
 * The providers the app can write readings with, safe to import in the browser: names, the variable that holds
 * each key in .env.local, and models to suggest. Never a key.
 */

export const PROVIDERS = {
  anthropic: { name: "Anthropic", keyVar: "ANTHROPIC_API_KEY", models: ["claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"] },
  // OpenAI's lineup changes often, so its model is always typed in rather than guessed here
  openai: { name: "OpenAI", keyVar: "OPENAI_API_KEY", models: [] },
} as const satisfies Record<string, { name: string; keyVar: string; models: readonly string[] }>;

export type ProviderId = keyof typeof PROVIDERS;
export const PROVIDER_IDS = Object.keys(PROVIDERS) as ProviderId[];
export const isProviderId = (value: unknown): value is ProviderId => typeof value === "string" && Object.hasOwn(PROVIDERS, value);

/** The model a provider uses when none is chosen: the first one suggested, if any. */
export const defaultModel = (provider: ProviderId): string | undefined => PROVIDERS[provider].models[0];
