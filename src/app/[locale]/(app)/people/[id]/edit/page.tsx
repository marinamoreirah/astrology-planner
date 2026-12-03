import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/app/page-skeleton";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getPerson } from "@/lib/data";
import { DeletePerson } from "@/components/people/delete-person";
import { OracleCard, SectionTitle } from "@/components/ui/card";
import { PersonForm } from "@/components/people/person-form";

export default function EditPersonPage({ params }: PageProps<"/[locale]/people/[id]/edit">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditPersonContent params={params} />
    </Suspense>
  );
}

/** Reads the URL params inside Suspense, so every link to this route shares one prefetched shell. */
async function EditPersonContent({ params }: { params: PageProps<"/[locale]/people/[id]/edit">["params"] }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const data = await getPerson(id);
  if (!data) notFound();
  const t = getDictionary(locale);
  const personHref = `/${locale}/people/${id}`;
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <SectionTitle eyebrow={data.person.name} title={t.person.editTitle} />
      <OracleCard pad="lg">
        <PersonForm person={data.person} cancelHref={personHref} />
      </OracleCard>
      <div className="flex justify-end">
        <DeletePerson id={data.person.id} name={data.person.name} />
      </div>
    </div>
  );
}
