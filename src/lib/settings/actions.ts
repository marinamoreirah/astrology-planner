"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { isLocale } from "@/i18n/config";
import { db } from "@/lib/db";
import { isProviderId } from "@/lib/brain/models";
import { deleteEverything, saveLlmChoice, savePrices } from "./repository";

/** A model id as providers write them: letters, digits and . - _ : / */
const MODEL = /^[\w.:/-]{1,100}$/;

export type SaveState = { ok: boolean; error?: "model" | "prices" } | null;

/** Saves the provider and model. The form never carries a key: keys are only read from .env.local. */
export async function saveLlm(_prev: SaveState, form: FormData): Promise<SaveState> {
  const provider = form.get("provider");
  const model = String(form.get("model") ?? "").trim();
  if (!isProviderId(provider)) throw new Error("Unknown provider");
  if (!MODEL.test(model)) return { ok: false, error: "model" };
  saveLlmChoice(db(), { provider, model });
  refresh();
  return { ok: true };
}

/** Saves the prices per million tokens, or clears them when both fields are empty. */
export async function savePriceSettings(_prev: SaveState, form: FormData): Promise<SaveState> {
  const [input, output] = ["input", "output"].map((k) => String(form.get(k) ?? "").trim().replace(",", "."));
  if (!input && !output) savePrices(db(), null);
  else {
    const value = { input: Number(input), output: Number(output) };
    if (!input || !output || !(value.input >= 0) || !(value.output >= 0)) return { ok: false, error: "prices" };
    savePrices(db(), value);
  }
  refresh();
  return { ok: true };
}

export async function eraseEverything(form: FormData) {
  const locale = String(form.get("locale"));
  if (!isLocale(locale)) throw new Error("Unknown locale");
  deleteEverything(db());
  redirect(`/${locale}`);
}
