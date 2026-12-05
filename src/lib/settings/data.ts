import "server-only";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { isProviderId } from "@/lib/brain/models.mjs";
import { keysPresent, providerConfig, resolveModel } from "@/lib/brain/provider";
import { usageByDay } from "@/lib/readings/usage";
import { appLocale, llmChoice, prices } from "./repository";

/*
 * What the first run and Settings show: the app's language, the provider and model, which keys are set (never
 * the keys themselves) and the usage log. Pages read these through src/lib/data.ts, like every other read.
 */

/** The language picked in the app, or null before the first run picks one. */
export async function getAppLocale() {
  await connection();
  return appLocale(db());
}

/** The provider and model in use, which keys are set (never the keys), and what keeps readings from being written. */
export async function getLlmSettings() {
  await connection();
  const env = process.env;
  const choice = llmChoice(db());
  const config = providerConfig(env, choice);
  const provider = choice.provider ?? (isProviderId(env.LLM_PROVIDER) ? env.LLM_PROVIDER : "anthropic");
  return {
    // Whether the person has picked a provider in the app yet: the first run asks until they do
    chosen: !!choice.provider,
    provider,
    // The model in use, even while the key is missing, so the form starts from it
    model: resolveModel(provider, env, choice.model) ?? "",
    // What keeps readings from being written, or the model they are written with
    status: config.ok ? ({ ok: true, model: config.model } as const) : ({ ok: false, problem: config.problem } as const),
    keys: keysPresent(env),
  };
}

/** Readings written per day, and the prices that turn their tokens into a cost. */
export async function getUsage() {
  await connection();
  const database = db();
  return { days: usageByDay(database), prices: prices(database) };
}
