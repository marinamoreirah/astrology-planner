import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { glossaryText } from "@/lib/glossary";
import { AppHeader } from "@/components/app/app-header";
import { GlossaryProvider } from "@/components/glossary/glossary-text";

/**
 * Shell shared by every app screen: the header and the glossary that readings highlight. The column below it
 * belongs to each group: (screens) for the app's own pages, people/[id] for a person's areas.
 */
export default async function AppLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <GlossaryProvider content={glossaryText(locale)}>
      <AppHeader />
      {children}
    </GlossaryProvider>
  );
}
