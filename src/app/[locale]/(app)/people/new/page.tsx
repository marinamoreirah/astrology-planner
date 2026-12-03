import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCities, KNOWN_PEOPLE } from "@/lib/data";
import { OracleCard, SectionTitle } from "@/components/ui/card";
import { PersonForm } from "@/components/people/person-form";

export default async function NewPersonPage({ params }: PageProps<"/[locale]/people/new">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <SectionTitle title={t.person.newTitle} />
      <OracleCard pad="lg">
        {/* Prototype: saving opens the sample person */}
        <PersonForm cities={getCities(locale)} afterSaveHref={`/${locale}/people/${KNOWN_PEOPLE[0].id}`} cancelHref={`/${locale}`} />
      </OracleCard>
    </div>
  );
}
