import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Button } from "@/components/ui/button";
import { Portal } from "@/components/ui/card";
import { Sparkle } from "@/components/ornaments/ornaments";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
      <Portal className="w-full max-w-sm text-primary" innerClassName="flex flex-col items-center gap-4 text-ink">
        <Sparkle size={20} className="animate-twinkle text-primary" />
        <h1 className="display text-3xl">{t.app.name}</h1>
        <p className="italic text-muted">{t.app.underConstruction}</p>
        <Button asChild>
          <Link href={`/${locale}/design-system`}>{t.app.viewDesignSystem}</Link>
        </Button>
      </Portal>
      <LocaleSwitcher locale={locale} path="" />
    </main>
  );
}
