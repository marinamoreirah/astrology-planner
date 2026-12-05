import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { getLlmSettings, getUsage } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { OracleCard, SectionTitle } from "@/components/ui/card";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Notice } from "@/components/app/notice";
import { ImportBackup } from "@/components/app/import-backup";
import { DeleteEverything } from "@/components/settings/delete-everything";
import { LlmForm } from "@/components/settings/llm-form";
import { Usage } from "@/components/settings/usage";
import { GlossaryHighlightToggle } from "@/components/glossary/highlight-toggle";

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
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span>
            {t.settings.glossaryHighlight}
            <span className="block text-sm italic text-muted">{t.settings.glossaryHighlightHint}</span>
          </span>
          <GlossaryHighlightToggle />
        </div>
      </OracleCard>

      <OracleCard>
        <h2 className="eyebrow text-muted">{t.settings.llm.title}</h2>
        <p className="mt-3 text-muted">{t.settings.llm.intro}</p>
        <Suspense fallback={<p className="mt-4 h-40 animate-pulse rounded-md bg-sunken" />}>
          <LlmSection t={t} />
        </Suspense>
      </OracleCard>

      <OracleCard>
        <h2 className="eyebrow text-muted">{t.settings.usage.title}</h2>
        <p className="mt-3 text-muted">{t.settings.usage.intro}</p>
        <Suspense fallback={<p className="mt-4 h-40 animate-pulse rounded-md bg-sunken" />}>
          <UsageSection />
        </Suspense>
      </OracleCard>

      <OracleCard>
        <h2 className="eyebrow text-muted">{t.settings.data.title}</h2>
        <p className="mt-3 text-muted">{t.settings.data.body}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button asChild variant="outline" size="sm">
            <a href="/api/backup" download>
              {t.settings.data.export}
            </a>
          </Button>
          <ImportBackup />
        </div>
        <div className="mt-6 border-t border-line pt-4">
          <DeleteEverything />
        </div>
      </OracleCard>
    </div>
  );
}

/** The provider and model, per request on the server. Only whether each key is set reaches the form. */
async function LlmSection({ t }: { t: Dictionary }) {
  const { status, ...settings } = await getLlmSettings();
  return (
    <>
      <LlmForm settings={settings} />
      {status.ok ? (
        <p className="mt-4 text-sm italic text-muted">{t.settings.llm.ready(status.model)}</p>
      ) : (
        status.problem !== "missingKey" && <Notice tone="warning" className="mt-4">{t.readings.problems[status.problem]}</Notice>
      )}
    </>
  );
}

async function UsageSection() {
  const { days, prices } = await getUsage();
  return <Usage days={days} prices={prices} />;
}
