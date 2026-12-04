"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import { Sparkle } from "@/components/ornaments/ornaments";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import { ThemeToggle } from "@/components/ui/theme-toggle";

/** Top bar of the app: brand, main sections, language and theme. */
export function AppHeader() {
  const { t, locale } = useI18n();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-2 sm:px-8">
        <Link href={`/${locale}`} aria-label={t.app.name} className="display mr-2 flex shrink-0 items-center gap-2 text-sm">
          <Sparkle size={14} className="text-primary" />
          <span className="hidden sm:inline">{t.app.name}</span>
        </Link>
        {/* The URL is only known at request time, so the path-aware part streams in behind a fallback */}
        <Suspense fallback={<HeaderNav path={null} />}>
          <CurrentHeaderNav />
        </Suspense>
        <ThemeToggle className="shrink-0" />
      </div>
    </header>
  );
}

function CurrentHeaderNav() {
  const { locale } = useI18n();
  return <HeaderNav path={usePathname().slice(`/${locale}`.length)} />;
}

/** Section links and language switcher. `path` is the route after the locale, or null while unknown. */
function HeaderNav({ path }: { path: string | null }) {
  const { t, locale } = useI18n();
  const links = [
    { href: "", label: t.app.nav.people, active: path === "" || !!path?.startsWith("/people") },
    { href: "/glossary", label: t.app.nav.glossary, active: !!path?.startsWith("/glossary") },
    { href: "/settings", label: t.app.nav.settings, active: !!path?.startsWith("/settings") },
  ];
  return (
    <>
      <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
        {links.map((l) => (
          <Link
            key={l.href}
            href={`/${locale}${l.href}`}
            aria-current={l.active ? "page" : undefined}
            className={cn(
              "eyebrow shrink-0 rounded-full px-3 py-2 text-[0.62rem] transition-colors hover:bg-sky-soft/40",
              l.active ? "text-ink" : "text-muted",
            )}
          >
            {l.label}
          </Link>
        ))}
      </nav>
      {/* With three sections, a phone has no room for it beside them; Settings keeps the language there */}
      <LocaleSwitcher locale={locale} path={path ?? ""} className="hidden shrink-0 sm:flex" />
    </>
  );
}
