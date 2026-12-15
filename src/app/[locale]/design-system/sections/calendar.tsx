import { Suspense } from "react";
import type { Locale } from "@/i18n/config";
import { CalendarExplorer } from "@/components/astro/calendar/explorer";
import { transitsByMonth } from "@/lib/forecast/plan-view";
import type { SampleData } from "@/lib/mock/sample-data";
import type { DesignSystemContent } from "../content.en";
import { Section, eyebrowFor } from "./shared";

/* 08 · The calendar explorer on the sample year, at every zoom. */

export function CalendarSection({ c, locale, sample }: { c: DesignSystemContent; locale: Locale; sample: SampleData }) {
  return (
    <Section id="calendar" eyebrow={eyebrowFor(c, "calendar")} title={c.calendar.title} intro={c.calendar.intro}>
      {/* The zoom and day live in this page's URL too; the page has one sticky bar, so the calendar's sticks right under it */}
      <Suspense>
        <div className="[--calendar-top:var(--header-h)]">
          <CalendarExplorer
            base={`/${locale}/design-system`}
            data={{
              year: 2027,
              month: 8,
              transits: sample.transits,
              days: sample.days,
              monthSummaries: { 8: sample.monthSummary },
              monthTransits: transitsByMonth(2027, sample.yearBars),
              weekSummaries: { [sample.weekStart]: sample.weekSummary },
              yearBars: sample.yearBars,
              eclipses: sample.eclipses,
            }}
          />
        </div>
      </Suspense>
    </Section>
  );
}
