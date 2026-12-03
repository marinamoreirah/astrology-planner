"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Choice, DateInput, Field, Input, Select, Textarea, TimeInput } from "@/components/ui/field";
import { CityAutocomplete } from "@/components/ui/city-autocomplete";
import type { City } from "@/lib/people/types";
import { Drawer, Tabs, TabsContent, TabsList, TabsTrigger, Tooltip } from "@/components/ui/overlays";
import { Sparkle } from "@/components/ornaments/ornaments";
import { TransitCard, TransitCardCompact } from "@/components/astro/reading";
import { useI18n } from "@/i18n/provider";
import { fmtLong, fmtShort } from "@/lib/format";
import type { SampleData } from "@/lib/mock/sample-data";
import { stagger } from "@/lib/motion";

type Precision = "exact" | "approximate" | "unknown";

export function BirthFormDemo({ cities }: { cities: SampleData["cities"] }) {
  const { t } = useI18n();
  const [city, setCity] = useState<City | null>(null);
  const [precision, setPrecision] = useState<Precision>("exact");
  return (
    <form className="grid gap-5" onSubmit={(e) => e.preventDefault()}>
      <Field label={t.form.name} htmlFor="ds-name">
        <Input id="ds-name" placeholder={t.form.namePlaceholder} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t.form.birthDate} htmlFor="ds-date">
          <DateInput id="ds-date" defaultValue="1990-08-06" />
        </Field>
        <Field label={t.form.birthTime} htmlFor="ds-time" hint={t.form.birthTimeHint}>
          <TimeInput id="ds-time" defaultValue="14:35" />
        </Field>
      </div>
      <Field label={t.form.timePrecision} htmlFor="ds-precision">
        <Choice
          name="ds-precision"
          value={precision}
          onChange={setPrecision}
          options={(["exact", "approximate", "unknown"] as const).map((v) => ({ value: v, ...t.form.precision[v] }))}
        />
      </Field>
      <Field label={t.form.birthCity} htmlFor="ds-city">
        <CityAutocomplete id="ds-city" cities={cities} value={city} onChange={setCity} />
      </Field>
      <Field label={t.form.houseSystem} htmlFor="ds-houses">
        <Select id="ds-houses" defaultValue="placidus">
          <option value="placidus">{t.form.placidus}</option>
          <option value="whole">{t.form.wholeSign}</option>
        </Select>
      </Field>
      <Field label={t.form.goals} htmlFor="ds-goals" hint={t.form.goalsHint}>
        <Textarea id="ds-goals" placeholder={t.form.goalsPlaceholder} />
      </Field>
      <Field label={t.form.errorExample} htmlFor="ds-err" error={t.form.errorMessage}>
        <Input id="ds-err" aria-invalid defaultValue="1890-02-31" />
      </Field>
      <div className="flex flex-wrap gap-3 pt-2">
        <Button type="submit">
          <Sparkle size={14} /> {t.form.submit}
        </Button>
        <Button type="button" variant="ghost">
          {t.form.clear}
        </Button>
      </div>
    </form>
  );
}

export function OverlaysDemo({
  sample,
  labels,
}: {
  sample: SampleData;
  labels: { archedTabs: string; tooltipButton: string; drawerButton: string };
}) {
  const { t } = useI18n();
  const eclipse = sample.byId["eclipse-aug"];
  const jupiter = sample.byId["jup-sun"];
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow mb-3 text-muted">{labels.archedTabs}</p>
        <Tabs defaultValue="year">
          <TabsList>
            <TabsTrigger value="year">{t.calendar.year}</TabsTrigger>
            <TabsTrigger value="month">{t.calendar.month}</TabsTrigger>
            <TabsTrigger value="week">{t.calendar.week}</TabsTrigger>
          </TabsList>
          {(["year", "month", "week"] as const).map((v) => (
            <TabsContent key={v} value={v}>
              <p className="text-muted">{t.calendar[v]}</p>
            </TabsContent>
          ))}
        </Tabs>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Tooltip content={`${jupiter.title} · ${t.calendar.exactTooltip(fmtShort(t, "2027-04-14"))}`}>
          <Button variant="outline" size="sm">
            {labels.tooltipButton}
          </Button>
        </Tooltip>
        <Drawer
          open={open}
          onOpenChange={setOpen}
          eyebrow={fmtLong(t, "2027-08-02")}
          title={eclipse.title}
          trigger={
            <Button variant="ink" size="sm">
              {labels.drawerButton}
            </Button>
          }
        >
          <TransitCard t={eclipse} />
        </Drawer>
      </div>
    </div>
  );
}

/** List of compact cards; each one opens the full reading in a sheet. */
export function CompactListDemo({ sample }: { sample: SampleData }) {
  const { t } = useI18n();
  const [openId, setOpenId] = useState<string | null>(null);
  const items = [sample.byId["pluto-mars"], sample.byId["ura-mer"], sample.byId["sat-sun"]];
  const current = sample.transits.find((tr) => tr.id === openId);
  return (
    <>
      <div className="space-y-3">
        {items.map((tr, i) => (
          <TransitCardCompact key={tr.id} t={tr} onOpen={() => setOpenId(tr.id)} style={stagger(i)} />
        ))}
      </div>
      <Drawer open={!!current} onOpenChange={(o) => !o && setOpenId(null)} eyebrow={t.ui.fullReading} title={current?.title ?? ""}>
        {current && <TransitCard t={current} />}
      </Drawer>
    </>
  );
}
