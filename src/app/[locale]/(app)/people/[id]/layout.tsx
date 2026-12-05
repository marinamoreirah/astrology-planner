import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPerson } from "@/lib/data";
import { defaultPlanYear } from "@/lib/plans";
import { PageMain } from "@/components/app/page-main";
import { PersonBar } from "@/components/people/person-bar";

/** Every screen of one person: their bar under the header, then the column. On a phone the column leaves room for the area bar. */
export default function PersonLayout({ children, params }: LayoutProps<"/[locale]/people/[id]">) {
  return (
    <>
      <Suspense fallback={<div className="h-[var(--person-bar-h)] border-b border-line" />}>
        <Bar params={params} />
      </Suspense>
      <PageMain className="pb-28 md:pb-10">{children}</PageMain>
    </>
  );
}

async function Bar({ params }: { params: LayoutProps<"/[locale]/people/[id]">["params"] }) {
  const { id } = await params;
  const data = await getPerson(id);
  if (!data) notFound();
  const { person } = data;
  return <PersonBar id={person.id} name={person.name} defaultYear={defaultPlanYear(person.planYears, new Date().getFullYear())} />;
}
