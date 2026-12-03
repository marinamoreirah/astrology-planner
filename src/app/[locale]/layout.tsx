import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import { Crimson_Pro, Jost, Noto_Sans_Symbols } from "next/font/google";
import { LOCALES, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { I18nProvider } from "@/i18n/provider";
import "../globals.css";

const jost = Jost({ variable: "--font-jost", subsets: ["latin", "latin-ext"] });
const crimson = Crimson_Pro({ variable: "--font-crimson", subsets: ["latin", "latin-ext"], style: ["normal", "italic"] });
const symbols = Noto_Sans_Symbols({ variable: "--font-symbols", subsets: ["symbols"] });

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = getDictionary(isLocale(locale) ? locale : "en");
  return { title: t.app.name, description: t.app.tagline };
}

// Applies the saved theme before first paint to avoid a light/dark flash.
const themeScript = `try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`;

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${jost.variable} ${crimson.variable} ${symbols.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {/* beforeInteractive: injected into the initial HTML, never re-rendered on client navigations */}
        <Script id="theme" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <I18nProvider locale={locale}>{children}</I18nProvider>
      </body>
    </html>
  );
}
