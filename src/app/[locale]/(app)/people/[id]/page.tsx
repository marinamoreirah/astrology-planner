import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/app/page-skeleton";
import { Download, Pencil } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { fmtDayMonthYear } from "@/lib/format";
import { getPerson } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { OracleCard, Portal, SectionTitle } from "@/components/ui/card";
import { Notice } from "@/components/app/notice";
import { ChartWheel } from "@/components/astro/chart-wheel";
import { PositionsTable } from "@/components/astro/positions-table";

/** A person: birth details, natal chart and their yearly plans. */
export default function PersonPage({ params }: PageProps<"/[locale]/people/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PersonContent params={params} />
    </Suspense>
  );
}

/** Reads the URL params inside Suspense, so every link to this route shares one prefetched shell. */
async function PersonContent({ params }: { params: PageProps<"/[locale]/people/[id]">["params"] }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const data = await getPerson(id);
  if (!data) notFound();
  const { person, chart } = data;
  const t = getDictionary(locale);
  const base = `/${locale}/people/${person.id}`;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionTitle title={person.name}>
          {t.people.born(fmtDayMonthYear(t, person.birthDate), person.city.name)}
          {person.timePrecision !== "unknown" && `, ${person.birthTime}`}
        </SectionTitle>
        <div className="flex gap-2">
          <Button asChild variant="ghost" size="sm">
            <a href={`/api/backup?personId=${person.id}`} download>
              <Download /> {t.settings.data.exportPerson}
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`${base}/edit`}>
              <Pencil /> {t.person.edit}
            </Link>
          </Button>
        </div>
      </div>
      {person.timePrecision !== "exact" && <Notice tone="warning">{t.person.timeNote[person.timePrecision]}</Notice>}

      <section className="space-y-4">
        <h2 className="eyebrow text-muted">{t.person.plansTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {person.planYears.map((year) => (
            <Link key={year} href={`${base}/${year}`} className="group block">
              <Portal className="text-primary transition-transform duration-300 group-hover:-translate-y-0.5" innerClassName="flex flex-col items-center gap-2 pt-10 text-ink">
                <span className="display text-4xl">{year}</span>
                <span className="text-sm text-muted">{t.person.planHint}</span>
                <span className="eyebrow mt-2 text-[0.62rem] text-primary">{t.person.openPlan}</span>
              </Portal>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="eyebrow text-muted">{t.person.chartTitle}</h2>
        <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_1fr]">
          <OracleCard className="flex justify-center">
            <ChartWheel chart={chart} />
          </OracleCard>
          <PositionsTable chart={chart} />
        </div>
      </section>
    </>
  );
}
