"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { isLocale, LOCALE_COOKIE } from "@/i18n/config";
import { db } from "@/lib/db";
import { isProviderId, PROVIDERS } from "@/lib/brain/models";
import { setEnvVars } from "./env-file";
import { deleteEverything, saveAppLocale, saveLlmChoice, savePrices } from "./repository";

/** A model id as providers write them: letters, digits and . - _ : / */
const MODEL = /^[\w.:/-]{1,100}$/;
/** An API key: printable characters with no spaces, so it fits on one line of .env.local. */
const API_KEY = /^[\x21-\x7e]{8,512}$/;

export type SaveState = { ok: boolean; error?: "model" | "key" | "prices" } | null;

/** Saves the app's language, for every screen and every reading written from now on, then opens `path` in it. */
export async function chooseLanguage(form: FormData) {
  const locale = String(form.get("locale"));
  const path = String(form.get("path") ?? "");
  if (!isLocale(locale)) throw new Error("Unknown locale");
  saveAppLocale(db(), locale);
  // The proxy reads the cookie to open unprefixed URLs ("/") in this language
  (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  redirect(`/${locale}${path.startsWith("/") && !path.startsWith("//") ? path : ""}`);
}

/**
 * Saves the provider and model, and the API key when one is typed. The key goes into .env.local and nowhere else;
 * an empty key field keeps the one already there.
 */
export async function saveLlm(_prev: SaveState, form: FormData): Promise<SaveState> {
  const provider = form.get("provider");
  const model = String(form.get("model") ?? "").trim();
  const apiKey = String(form.get("apiKey") ?? "").trim();
  if (!isProviderId(provider)) throw new Error("Unknown provider");
  if (!MODEL.test(model)) return { ok: false, error: "model" };
  if (apiKey && !API_KEY.test(apiKey)) return { ok: false, error: "key" };
  if (apiKey) setEnvVars({ [PROVIDERS[provider].keyVar]: apiKey });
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

export async function eraseEverything() {
  deleteEverything(db());
  // Back to the first run: the keys typed in the app and the language go too
  setEnvVars(Object.fromEntries(Object.values(PROVIDERS).map((p) => [p.keyVar, ""])));
  (await cookies()).delete(LOCALE_COOKIE);
  redirect("/");
}
