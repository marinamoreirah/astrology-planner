import { z } from "zod";
import { HOUSE_SYSTEMS, TIME_PRECISIONS } from "./types";
import type { PersonInput } from "./repository";

/** Keys of `form.errors` in the dictionaries, so messages show in the reader's language. */
export type FieldErrorKey = "nameRequired" | "dateInvalid" | "dateRange" | "timeRequired" | "cityRequired";

/** A birth place as stored: also checked when a backup is imported. */
export const citySchema = z.object({
  name: z.string().min(1),
  region: z.string(),
  country: z.string(),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  tz: z.string().min(1),
});

/** Today on this computer's calendar (yyyy-mm-dd), not in UTC: a birth today is accepted from local midnight on. */
function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** A real calendar date (yyyy-mm-dd) between 1900 and today. Error messages are dictionary keys. */
export const birthDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "dateInvalid")
  .refine((d) => !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d), "dateInvalid")
  .refine((d) => d >= "1900-01-01" && d <= localToday(), "dateRange");

/** A birth time as stored (hh:mm); empty when the time is unknown. */
export const BIRTH_TIME = /^\d{2}:\d{2}$/;

const schema = z
  .object({
    name: z.string().trim().min(1, "nameRequired").max(80),
    birthDate: birthDateSchema,
    birthTime: z.string().default(""), // browsers do not submit the disabled time field when the time is unknown
    timePrecision: z.enum(TIME_PRECISIONS),
    city: z.string().transform((json, ctx) => {
      const parsed = citySchema.safeParse(parseJson(json));
      if (!parsed.success) {
        ctx.addIssue({ code: "custom", message: "cityRequired" });
        return z.NEVER;
      }
      return parsed.data;
    }),
    houseSystem: z.enum(HOUSE_SYSTEMS),
    goals: z.string().trim().max(1000).default(""),
  })
  .transform((p) => ({ ...p, birthTime: p.timePrecision === "unknown" ? "" : p.birthTime }));

export type ValidationResult = { ok: true; person: PersonInput } | { ok: false; errors: Partial<Record<keyof PersonInput, FieldErrorKey>> };

const FIELD_DEFAULT: Partial<Record<keyof PersonInput, FieldErrorKey>> = {
  name: "nameRequired",
  birthDate: "dateInvalid",
  birthTime: "timeRequired",
  city: "cityRequired",
};
const KNOWN: FieldErrorKey[] = ["nameRequired", "dateInvalid", "dateRange", "timeRequired", "cityRequired"];

function parseJson(text: string): unknown {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

/** Validates the person form. Field errors are dictionary keys. */
export function validatePerson(form: FormData): ValidationResult {
  const raw = Object.fromEntries(form);
  const result = schema.safeParse(raw);
  const errors: Partial<Record<keyof PersonInput, FieldErrorKey>> = {};
  // Checked outside the schema so it is reported together with every other field error
  if (raw.timePrecision !== "unknown" && !BIRTH_TIME.test(String(raw.birthTime ?? ""))) errors.birthTime = "timeRequired";
  if (result.success) return Object.keys(errors).length ? { ok: false, errors } : { ok: true, person: result.data };
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof PersonInput;
    const key = KNOWN.includes(issue.message as FieldErrorKey) ? (issue.message as FieldErrorKey) : FIELD_DEFAULT[field];
    if (key) errors[field] ??= key;
  }
  return { ok: false, errors };
}
