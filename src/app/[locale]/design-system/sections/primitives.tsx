import { Button } from "@/components/ui/button";
import { NatureBadge, Tag } from "@/components/ui/badge";
import { OracleCard } from "@/components/ui/card";
import { Sparkle } from "@/components/ornaments/ornaments";
import { SignGlyph } from "@/components/astro/glyphs";
import { NATURES } from "@/lib/astro/symbols";
import { type SampleData } from "@/lib/mock/sample-data";
import { type Dictionary } from "@/i18n/dictionaries";
import { OverlaysDemo } from "../demos";
import { PersonForm } from "@/components/people/person-form";
import { PersonCard } from "@/components/people/person-card";
import { Notice } from "@/components/app/notice";
import { EmptyState } from "@/components/app/empty-state";
import { Field, Input } from "@/components/ui/field";
import { type DesignSystemContent } from "../content.en";
import { eyebrowFor, Section, Sub } from "./shared";

/* 06 · Buttons, fields, cards, overlays and the app's small parts. */

export function Primitives({ c, t, sample }: { c: DesignSystemContent; t: Dictionary; sample: SampleData }) {
  const b = c.primitives.buttons;
  return (
    <Section id="primitives" eyebrow={eyebrowFor(c, "primitives")} title={c.primitives.title}>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-10">
          <Sub title={c.primitives.buttonsTitle}>
            <div className="flex flex-wrap items-center gap-3">
              <Button>
                <Sparkle size={13} /> {b.primary}
              </Button>
              <Button variant="ink">{b.ink}</Button>
              <Button variant="outline">{b.outline}</Button>
              <Button variant="ghost">{b.ghost}</Button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button size="sm">{b.small}</Button>
              <Button size="lg">{b.large}</Button>
              <Button disabled>{b.disabled}</Button>
            </div>
          </Sub>
          <Sub title={c.primitives.badgesTitle}>
            <div className="flex flex-wrap gap-2">
              {NATURES.map((n) => (
                <NatureBadge key={n} nature={n} />
              ))}
              <Tag>9</Tag>
              <Tag>
                <SignGlyph id="leo" />
              </Tag>
              <Tag>×3</Tag>
            </div>
          </Sub>
          <Sub title={c.primitives.overlaysTitle}>
            <OverlaysDemo sample={sample} labels={c.primitives} />
          </Sub>
          <Sub title={c.primitives.personCardTitle}>
            <PersonCard person={sample.person} sunSign="leo" href="#primitives" t={t} />
          </Sub>
          <Sub title={c.primitives.statesTitle}>
            <div className="space-y-4">
              <Field label={t.form.birthDate} htmlFor="ds-error" error={t.form.errorMessage}>
                <Input id="ds-error" aria-invalid defaultValue="1890-02-31" />
              </Field>
              <Notice>{t.settings.llm.keySet}</Notice>
              <Notice tone="warning">{t.readings.problems.missingKey}</Notice>
              <EmptyState title={t.people.empty.title} body={t.people.empty.body} />
            </div>
          </Sub>
        </div>
        <Sub title={c.primitives.formTitle}>
          <OracleCard pad="lg">
            <PersonForm preview />
          </OracleCard>
        </Sub>
      </div>
    </Section>
  );
}
