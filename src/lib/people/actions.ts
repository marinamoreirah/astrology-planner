"use server";

import { redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { db } from "@/lib/db";
import { DEFAULT_PLAN_YEAR } from "@/lib/plans";
import { createPerson, deletePerson, updatePerson } from "@/lib/people/repository";
import { validatePerson, type FieldErrorKey } from "@/lib/people/validation";
import type { PersonInput } from "@/lib/people/repository";

export type SavePersonState = { errors: Partial<Record<keyof PersonInput, FieldErrorKey>> };

/** Creates or updates a person from the form, then opens their page. Returns field errors when invalid. */
export async function savePerson(_prev: SavePersonState, form: FormData): Promise<SavePersonState> {
  const locale = String(form.get("locale"));
  if (!isLocale(locale)) throw new Error("Unknown locale");
  const result = validatePerson(form);
  if (!result.ok) return { errors: result.errors };

  const id = String(form.get("id") || "");
  if (id) {
    if (!updatePerson(db(), id, result.person)) throw new Error("Person not found");
    redirect(`/${locale}/people/${id}`);
  }
  // A new person starts with a plan for the default year, written in the language they are using now (ADR 0005)
  const newId = createPerson(db(), result.person, { year: DEFAULT_PLAN_YEAR, readingLocale: locale });
  redirect(`/${locale}/people/${newId}`);
}

export async function removePerson(form: FormData) {
  const locale = String(form.get("locale"));
  if (!isLocale(locale)) throw new Error("Unknown locale");
  deletePerson(db(), String(form.get("id")));
  redirect(`/${locale}`);
}
