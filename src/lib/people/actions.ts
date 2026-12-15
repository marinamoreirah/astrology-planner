"use server";

import { redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { db } from "@/lib/db";
import { nextPlanYear, plannableYears } from "@/lib/plans";
import { yearHref } from "@/lib/routes";
import { addPlan, createPerson, deletePerson, findPerson, updatePerson } from "@/lib/people/repository";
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
  const newId = createPerson(db(), result.person, nextPlanYear(new Date()));
  redirect(`/${locale}/people/${newId}`);
}

/** Adds a plan for one of the years a person can plan, then opens it. */
export async function addPlanYear(form: FormData) {
  const locale = String(form.get("locale"));
  if (!isLocale(locale)) throw new Error("Unknown locale");
  const id = String(form.get("id"));
  const year = Number(form.get("year"));
  const person = findPerson(db(), id);
  if (!person) throw new Error("Person not found");
  if (!plannableYears(new Date(), person.birthDate).includes(year)) throw new Error("Year out of range");
  addPlan(db(), id, year);
  redirect(yearHref(locale, id, year));
}

export async function removePerson(form: FormData) {
  const locale = String(form.get("locale"));
  if (!isLocale(locale)) throw new Error("Unknown locale");
  deletePerson(db(), String(form.get("id")));
  redirect(`/${locale}`);
}
