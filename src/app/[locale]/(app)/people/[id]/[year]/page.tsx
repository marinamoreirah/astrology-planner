import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/app/page-skeleton";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getPlan } from "@/lib/data";
import { calendarHref, yearHref } from "@/lib/routes";
import { StepTitle } from "@/components/app/step-title";
import { PeriodSummaryCard } from "@/components/astro/period-summary";
import { KeyTransits } from "@/components/astro/key-transits";
import { YearPortals } from "@/components/astro/year-portals";
import { PlanReadingsProvider } from "@/components/readings/plan-readings";
import { WriteReadings } from "@/components/readings/write-readings";

/** A person's Year area: the theme of the year, its reading and its key transits. Every date leads into the calendar. */
export default function YearPage({ params }: PageProps<"/[locale]/people/[id]/[year]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <YearContent params={params} />
    </Suspense>
  );
}

/** Reads the URL params inside Suspense, so every link to this route shares one prefetched shell. */
async function YearContent({ params }: { params: PageProps<"/[locale]/people/[id]/[year]">["params"] }) {
  const { locale, id, year: yearParam } = await params;
  if (!isLocale(locale)) notFound();
  const plan = await getPlan(id, Number(yearParam), locale);
  if (!plan) notFound();
  const t = getDictionary(locale);
  const { year } = plan.calendar;
  const { planYears } = plan.person;
  // The arrows lead to the neighbouring planned years, or say there is none yet
  const step = (other: number | undefined, fallback: number) =>
    other ? { href: yearHref(locale, id, other), label: t.plan.title(other) } : { label: t.plan.noPlan(fallback) };

  const { readings } = plan;
  const yearWritten = !readings.missing.base.some((job) => job.kind === "year");
  return (
    <PlanReadingsProvider value={{ personId: id, year, canWrite: readings.problem === null }}>
      <StepTitle
        title={t.plan.title(year)}
        prev={step(planYears.findLast((y) => y < year), year - 1)}
        next={step(planYears.find((y) => y > year), year + 1)}
      />
      <WriteReadings personId={id} year={year} missing={readings.missing} problem={readings.problem} />
      <PeriodSummaryCard
        s={plan.summary}
        level="year"
        portal={plan.periods.length ? <YearPortals year={year} periods={plan.periods} today={plan.today} /> : undefined}
        // The year's text and the theme of each of its parts are one reading of the year, rewritten together
        rewrite={yearWritten ? [{ kind: "year" as const }, ...plan.periods.map((_, index) => ({ kind: "period" as const, index }))] : undefined}
        calendarBase={calendarHref(locale, id, year)}
      />
      <KeyTransits
        transits={plan.keyTransits}
        calendar={{ year, yearBars: plan.calendar.yearBars, eclipses: plan.calendar.eclipses }}
        calendarBase={calendarHref(locale, id, year)} />
    </PlanReadingsProvider>
  );
}
