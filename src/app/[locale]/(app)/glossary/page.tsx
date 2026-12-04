import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { glossaryText } from "@/lib/glossary";
import { SectionTitle } from "@/components/ui/card";
import { Glossary } from "@/components/glossary/glossary";

/** The astrological glossary: every term the readings use, explained in plain words. Static, so no data access. */
export default async function GlossaryPage({ params }: PageProps<"/[locale]/glossary">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <SectionTitle eyebrow={t.glossary.eyebrow} title={t.glossary.title}>
        {t.glossary.intro}
      </SectionTitle>
      <Glossary text={glossaryText(locale)} />
    </div>
  );
}
