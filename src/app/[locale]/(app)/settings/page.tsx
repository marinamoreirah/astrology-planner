import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { isLocale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { Button } from "@/components/ui/button";
import { OracleCard, SectionTitle } from "@/components/ui/card";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Notice } from "@/components/app/notice";

export default async function SettingsPage({ params }: PageProps<"/[locale]/settings">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <SectionTitle title={t.settings.title} />

      <OracleCard>
        <h2 className="eyebrow text-muted">{t.settings.appearance}</h2>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span>{t.settings.language}</span>
          <LocaleSwitcher locale={locale} path="/settings" />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span>
            {t.settings.theme}
            <span className="block text-sm italic text-muted">{t.settings.themeHint}</span>
          </span>
          <ThemeToggle />
        </div>
      </OracleCard>

      <OracleCard>
        <h2 className="eyebrow text-muted">{t.settings.llm.title}</h2>
        <Suspense fallback={<p className="mt-4 h-12 animate-pulse rounded-md bg-sunken" />}>
          <LlmStatus t={t} />
        </Suspense>
        <p className="mt-3 text-sm italic text-muted">{t.settings.llm.howTo}</p>
      </OracleCard>

      <OracleCard>
        <h2 className="eyebrow text-muted">{t.settings.data.title}</h2>
        <p className="mt-3 text-muted">{t.settings.data.body}</p>
        <div className="mt-4 flex gap-3">
          <Button variant="outline" size="sm" disabled>
            {t.settings.data.export}
          </Button>
          <Button variant="outline" size="sm" disabled>
            {t.settings.data.import}
          </Button>
        </div>
      </OracleCard>
    </div>
  );
}

/** Reads the provider and whether its key is set, per request, on the server. Never exposes the key. */
async function LlmStatus({ t }: { t: Dictionary }) {
  await connection();
  const provider = process.env.LLM_PROVIDER === "openai" ? "openai" : "anthropic";
  const key = provider === "openai" ? process.env.OPENAI_API_KEY : process.env.ANTHROPIC_API_KEY;
  const name = provider === "openai" ? "OpenAI" : "Anthropic";
  return (
    <div className="mt-4 space-y-3">
      <p>{t.settings.llm.provider(name)}</p>
      {key ? <Notice>{t.settings.llm.keySet}</Notice> : <Notice tone="warning">{t.settings.llm.keyMissing}</Notice>}
    </div>
  );
}
