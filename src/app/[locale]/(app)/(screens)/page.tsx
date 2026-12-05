import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, LOCALES, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { getAppLocale, getLlmSettings, listPeople } from "@/lib/data";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import { Button } from "@/components/ui/button";
import { OracleCard, SectionTitle } from "@/components/ui/card";
import { LlmForm } from "@/components/settings/llm-form";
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
  const [language, people, llm] = await Promise.all([getAppLocale(), listPeople(), getLlmSettings()]);

  // The first run starts with the language, before anything else: every screen and reading follows it
  if (!language)
    return (
      <OracleCard className="mx-auto max-w-md animate-rise text-center">
        <h1 className="font-display text-2xl">{t.onboarding.chooseLanguage}</h1>
        {LOCALES.filter((l) => l !== locale).map((l) => (
          <p key={l} lang={l} className="mt-1 text-muted">
            {getDictionary(l).onboarding.chooseLanguage}
          </p>
        ))}
        <LocaleSwitcher locale={locale} path="" className="mx-auto mt-6" />
      </OracleCard>
    );

  const addButton = (
    <Button asChild>
      <Link href={`/${locale}/people/new`}>
        <Sparkle size={13} /> {t.people.add}
      </Link>
    </Button>
  );

  // The first run asks who writes the readings, until a provider is picked here or in Settings
  const welcome = !llm.chosen && (
    <OracleCard className="mx-auto mb-10 max-w-2xl animate-rise">
      <p className="eyebrow text-primary">{t.settings.llm.welcome.eyebrow}</p>
      <h2 className="mt-2 font-display text-2xl">{t.settings.llm.welcome.title}</h2>
      <p className="mt-3 text-muted">{t.settings.llm.welcome.body}</p>
      <LlmForm settings={llm} />
    </OracleCard>
  );

  if (!people.length)
    return (
      <>
        {welcome}
        <EmptyState title={t.people.empty.title} body={t.people.empty.body} action={addButton} />
      </>
    );

  return (
    <>
      {welcome}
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
