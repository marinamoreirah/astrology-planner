import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { glossaryText } from "@/lib/glossary";
import { AppHeader } from "@/components/app/app-header";
import { GlossaryProvider } from "@/components/glossary/glossary-text";

/** Shell shared by every app screen: header, a centered column and the glossary that readings highlight. */
export default async function AppLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <GlossaryProvider content={glossaryText(locale)}>
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-10 px-4 py-10 sm:px-8">{children}</main>
    </GlossaryProvider>
  );
}
