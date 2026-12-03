import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/app/page-skeleton";
import { ChevronLeft } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getPlan } from "@/lib/data";
import { Notice } from "@/components/app/notice";
import { SectionTitle } from "@/components/ui/card";
import { PeriodSummaryCard } from "@/components/astro/reading";
import { TransitList } from "@/components/astro/transit-list";
import { CalendarExplorer } from "@/components/astro/calendar";

/** A person's plan for one year: the theme of the year, its key transits and the calendar. */
export default function PlanPage({ params }: PageProps<"/[locale]/people/[id]/[year]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PlanContent params={params} />
    </Suspense>
  );
}

/** Reads the URL params inside Suspense, so every link to this route shares one prefetched shell. */
async function PlanContent({ params }: { params: PageProps<"/[locale]/people/[id]/[year]">["params"] }) {
  const { locale, id, year } = await params;
  if (!isLocale(locale)) notFound();
  const plan = await getPlan(id, Number(year), locale);
  if (!plan) notFound();
  const t = getDictionary(locale);

  return (
    <>
      <Link href={`/${locale}/people/${id}`} className="eyebrow inline-flex items-center gap-1 text-[0.62rem] text-muted hover:text-ink">
        <ChevronLeft className="size-3.5" /> {t.plan.back(plan.person.name)}
      </Link>
      <SectionTitle eyebrow={plan.person.name} title={t.plan.title(plan.calendar.year)} />
      <Notice>{t.plan.sampleNotice}</Notice>
      <PeriodSummaryCard s={plan.summary} level="year" />

      <section className="space-y-4">
        <h2 className="eyebrow text-muted">{t.plan.keyTransits}</h2>
        <TransitList transits={plan.keyTransits} year={plan.calendar.year} />
      </section>

      <section className="space-y-4">
        <h2 className="eyebrow text-muted">{t.plan.calendar}</h2>
        <CalendarExplorer data={plan.calendar} />
      </section>
    </>
  );
}
