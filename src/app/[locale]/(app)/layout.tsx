import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { AppHeader } from "@/components/app/app-header";
import { Notice } from "@/components/app/notice";

/** Shell shared by every app screen: header, prototype notice and a centered column. */
export default async function AppLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  const t = getDictionary(isLocale(locale) ? locale : "en");
  return (
    <>
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-10 px-4 py-10 sm:px-8">
        <Notice>{t.app.sampleNotice}</Notice>
        {children}
      </main>
    </>
  );
}
