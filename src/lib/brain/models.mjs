// The providers the app can write readings with: names, the variable that holds each key in .env.local, and models
// to suggest. Never a key. Plain JavaScript so the setup and doctor scripts import the same list as the app (and
// the browser can import it too).

export const PROVIDERS = /** @type {const} */ ({
  anthropic: { name: "Anthropic", keyVar: "ANTHROPIC_API_KEY", models: ["claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"] },
  // OpenAI's lineup changes often, so its model is always typed in rather than guessed here
  openai: { name: "OpenAI", keyVar: "OPENAI_API_KEY", models: [] },
});

/** @typedef {keyof typeof PROVIDERS} ProviderId */

/** @type {ProviderId[]} */
export const PROVIDER_IDS = /** @type {ProviderId[]} */ (Object.keys(PROVIDERS));

/** @returns {value is ProviderId} */
export const isProviderId = (/** @type {unknown} */ value) => typeof value === "string" && Object.hasOwn(PROVIDERS, value);

/** The model a provider uses when none is chosen: the first one suggested, if any. */
export const defaultModel = (/** @type {ProviderId} */ provider) => /** @type {readonly string[]} */ (PROVIDERS[provider].models)[0];

/** An API key as providers issue them: letters, digits, dots, dashes and underscores, so it sits on one line of
 * .env.local with no quoting and nothing a dotenv parser would cut (#) or expand ($). */
export const API_KEY_PATTERN = /^[A-Za-z0-9._-]{8,512}$/;
