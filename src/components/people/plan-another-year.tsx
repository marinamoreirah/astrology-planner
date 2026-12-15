"use client";

import { useFormStatus } from "react-dom";
import { useI18n } from "@/i18n/provider";
import { planYear } from "@/lib/people/actions";
import { Portal } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/**
 * The portal after a person's planned years: one button per year they can still plan. The year after the last
 * one planned comes first, as the main button; the others sit beside it.
 */
export function PlanAnotherYear({ personId, years, suggested }: { personId: string; years: number[]; suggested: number }) {
  const { t, locale } = useI18n();
  return (
    <Portal className="h-full text-line-strong" innerClassName="flex flex-col items-center gap-3 pt-10 text-ink">
      <span className="eyebrow text-primary">{t.person.planAnother}</span>
      <span className="text-sm text-muted">{t.person.planAnotherHint}</span>
      <form action={planYear} className="mt-1 flex flex-wrap justify-center gap-2">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="id" value={personId} />
        {years.map((year) => (
          <YearButton key={year} year={year} main={year === suggested} />
        ))}
      </form>
    </Portal>
  );
}

function YearButton({ year, main }: { year: number; main: boolean }) {
  const { t } = useI18n();
  const { pending } = useFormStatus();
  return (
    <Button type="submit" name="year" value={year} size="sm" variant={main ? "primary" : "ghost"} disabled={pending} aria-label={t.person.planYear(year)}>
      {year}
    </Button>
  );
}
