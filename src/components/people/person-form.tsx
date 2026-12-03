"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/i18n/provider";
import { HOUSE_SYSTEMS, TIME_PRECISIONS, type City, type HouseSystem, type Person, type TimePrecision } from "@/lib/people/types";
import { savePerson, type SavePersonState } from "@/lib/people/actions";
import { Button } from "@/components/ui/button";
import { Choice, DateInput, Field, Input, Textarea, TimeInput } from "@/components/ui/field";
import { CityAutocomplete } from "@/components/ui/city-autocomplete";
import { Sparkle } from "@/components/ornaments/ornaments";

const NO_ERRORS: SavePersonState = { errors: {} };

/**
 * Birth details form, used to create and to edit a person. Validated and saved on the server
 * (savePerson). With `preview`, as on the design system page, submitting does nothing.
 */
export function PersonForm({ person, cancelHref, preview = false }: { person?: Person; cancelHref?: string; preview?: boolean }) {
  const { t, locale } = useI18n();
  const [state, action, saving] = useActionState(savePerson, NO_ERRORS);
  const [city, setCity] = useState<City | null>(person?.city ?? null);
  const [precision, setPrecision] = useState<TimePrecision>(person?.timePrecision ?? "exact");
  const [houseSystem, setHouseSystem] = useState<HouseSystem>(person?.houseSystem ?? "placidus");
  const error = (field: keyof SavePersonState["errors"]) => {
    const key = state.errors[field];
    return key ? t.form.errors[key] : undefined;
  };

  return (
    <form action={action} onSubmit={preview ? (e) => e.preventDefault() : undefined} noValidate className="grid gap-5">
      <input type="hidden" name="locale" value={locale} />
      {person && <input type="hidden" name="id" value={person.id} />}

      <Field label={t.form.name} htmlFor="person-name" error={error("name")}>
        <Input id="person-name" name="name" defaultValue={person?.name} placeholder={t.form.namePlaceholder} aria-invalid={!!error("name")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t.form.birthDate} htmlFor="person-date" error={error("birthDate")}>
          <DateInput id="person-date" name="birthDate" defaultValue={person?.birthDate} aria-invalid={!!error("birthDate")} />
        </Field>
        <Field label={t.form.birthTime} htmlFor="person-time" hint={t.form.birthTimeHint} error={error("birthTime")}>
          <TimeInput
            id="person-time"
            name="birthTime"
            defaultValue={person?.birthTime}
            disabled={precision === "unknown"}
            aria-invalid={!!error("birthTime")}
          />
        </Field>
      </div>
      <Field label={t.form.timePrecision} htmlFor="person-precision">
        <Choice
          id="person-precision"
          name="timePrecision"
          value={precision}
          onChange={setPrecision}
          options={TIME_PRECISIONS.map((v) => ({ value: v, ...t.form.precision[v] }))}
        />
      </Field>
      <Field label={t.form.birthCity} htmlFor="person-city" error={error("city")}>
        <CityAutocomplete id="person-city" name="city" value={city} onChange={setCity} />
      </Field>
      <Field label={t.form.houseSystem} htmlFor="person-houses" hint={t.form.houseSystemHint}>
        <Choice
          id="person-houses"
          name="houseSystem"
          value={houseSystem}
          onChange={setHouseSystem}
          options={HOUSE_SYSTEMS.map((v) => ({ value: v, ...t.form.houseSystems[v] }))}
        />
      </Field>
      <Field label={t.form.goals} htmlFor="person-goals" hint={t.form.goalsHint}>
        <Textarea id="person-goals" name="goals" defaultValue={person?.goals} placeholder={t.form.goalsPlaceholder} />
      </Field>
      <div className="flex flex-wrap gap-3 pt-2">
        <Button type="submit" disabled={saving}>
          <Sparkle size={14} /> {saving ? t.person.saving : person ? t.person.save : t.form.submit}
        </Button>
        {cancelHref && (
          <Button asChild variant="ghost">
            <Link href={cancelHref}>{t.person.cancel}</Link>
          </Button>
        )}
      </div>
    </form>
  );
}
