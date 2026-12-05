import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/app/page-skeleton";
import { isLocale } from "@/i18n/config";
import { getPlan } from "@/lib/data";
import { calendarHref } from "@/lib/routes";
import { CalendarExplorer } from "@/components/astro/calendar/explorer";
import { PlanReadingsProvider } from "@/components/readings/plan-readings";

/** A person's Calendar area: the planned year from the whole year down to one day. */
export default function CalendarPage({ params }: PageProps<"/[locale]/people/[id]/[year]/calendar">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CalendarContent params={params} />
    </Suspense>
  );
}

/** Reads the URL inside Suspense, so every link to this route shares one prefetched shell. */
async function CalendarContent({ params }: { params: PageProps<"/[locale]/people/[id]/[year]/calendar">["params"] }) {
  const { locale, id, year: yearParam } = await params;
  if (!isLocale(locale)) notFound();
  const plan = await getPlan(id, Number(yearParam), locale);
  if (!plan) notFound();
  const { year } = plan.calendar;
  const otherYears = Object.fromEntries(plan.person.planYears.filter((y) => y !== year).map((y) => [y, calendarHref(locale, id, y)]));
  return (
    <PlanReadingsProvider value={{ personId: id, year, canWrite: plan.readings.problem === null }}>
      <CalendarExplorer data={plan.calendar} base={calendarHref(locale, id, year)} today={plan.today} otherYears={otherYears} />
    </PlanReadingsProvider>
  );
}
