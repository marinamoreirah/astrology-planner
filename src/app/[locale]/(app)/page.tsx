import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { listPeople } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { SectionTitle } from "@/components/ui/card";
import { Sparkle } from "@/components/ornaments/ornaments";
import { EmptyState } from "@/components/app/empty-state";
import { PageSkeleton } from "@/components/app/page-skeleton";
import { PersonCard } from "@/components/people/person-card";

/** Home: the people whose charts and plans the app keeps. */
export default async function PeoplePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <Suspense fallback={<PageSkeleton />}>
      <People locale={locale} t={t} />
    </Suspense>
  );
}

async function People({ locale, t }: { locale: Locale; t: Dictionary }) {
  const people = await listPeople();
  const addButton = (
    <Button asChild>
      <Link href={`/${locale}/people/new`}>
        <Sparkle size={13} /> {t.people.add}
      </Link>
    </Button>
  );

  if (!people.length) return <EmptyState title={t.people.empty.title} body={t.people.empty.body} action={addButton} />;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionTitle title={t.people.title}>{t.people.intro}</SectionTitle>
        {addButton}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {people.map(({ person, sunSign }) => (
          <PersonCard key={person.id} person={person} sunSign={sunSign} href={`/${locale}/people/${person.id}`} t={t} />
        ))}
      </div>
    </>
  );
}
