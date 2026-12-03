"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useI18n } from "@/i18n/provider";
import { HOUSE_SYSTEMS, TIME_PRECISIONS, type City, type HouseSystem, type Person, type TimePrecision } from "@/lib/people/types";
import { Button } from "@/components/ui/button";
import { Choice, DateInput, Field, Input, Textarea, TimeInput } from "@/components/ui/field";
import { CityAutocomplete } from "@/components/ui/city-autocomplete";
import { Sparkle } from "@/components/ornaments/ornaments";

/**
 * Birth details form, used to create and to edit a person.
 * Prototype: submitting navigates to `afterSaveHref`. Saving to the local database arrives in slice 1.
 */
export function PersonForm({
  cities,
  person,
  afterSaveHref,
  cancelHref,
}: {
  cities: City[];
  person?: Person;
  afterSaveHref: string;
  cancelHref?: string;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [city, setCity] = useState<City | null>(person?.city ?? null);
  const [precision, setPrecision] = useState<TimePrecision>(person?.timePrecision ?? "exact");
  const [houseSystem, setHouseSystem] = useState<HouseSystem>(person?.houseSystem ?? "placidus");

  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(afterSaveHref);
      }}
    >
      <Field label={t.form.name} htmlFor="person-name">
        <Input id="person-name" name="name" required defaultValue={person?.name} placeholder={t.form.namePlaceholder} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t.form.birthDate} htmlFor="person-date">
          <DateInput id="person-date" name="birthDate" required defaultValue={person?.birthDate} />
        </Field>
        <Field label={t.form.birthTime} htmlFor="person-time" hint={t.form.birthTimeHint}>
          <TimeInput id="person-time" name="birthTime" defaultValue={person?.birthTime} disabled={precision === "unknown"} />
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
      <Field label={t.form.birthCity} htmlFor="person-city">
        <CityAutocomplete id="person-city" cities={cities} value={city} onChange={setCity} />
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
        <Button type="submit">
          <Sparkle size={14} /> {person ? t.person.save : t.form.submit}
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
