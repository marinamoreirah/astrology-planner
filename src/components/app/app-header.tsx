"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import { Sparkle } from "@/components/ornaments/ornaments";
import { ThemeToggle } from "@/components/ui/theme-toggle";

/**
 * Top bar of the app: brand, main sections and theme. On a phone the sections fold into a menu that opens under
 * the bar. The language lives in Settings, so the bar stays one short row everywhere.
 */
export function AppHeader() {
  const { t, locale } = useI18n();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-[var(--header-h)] max-w-5xl items-center gap-2 px-4 sm:px-8">
        <Link href={`/${locale}`} className="display mr-2 flex flex-1 items-center gap-2 text-sm md:flex-none">
          <Sparkle size={14} className="text-primary" />
          {t.app.name}
        </Link>
        {/* The URL is only known at request time, so the path-aware part streams in behind a fallback */}
        <Suspense fallback={<Sections path={null} />}>
          <CurrentSections />
        </Suspense>
      </div>
    </header>
  );
}

function CurrentSections() {
  const { locale } = useI18n();
  return <Sections path={usePathname().slice(`/${locale}`.length)} />;
}

/** Section links, theme and the phone menu. `path` is the route after the locale, or null while unknown. */
function Sections({ path }: { path: string | null }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const links = [
    { href: "", label: t.app.nav.people, active: path === "" || !!path?.startsWith("/people") },
    { href: "/glossary", label: t.app.nav.glossary, active: !!path?.startsWith("/glossary") },
    { href: "/settings", label: t.app.nav.settings, active: !!path?.startsWith("/settings") },
  ];
  const link = (l: (typeof links)[number], className: string) => (
    <Link
      key={l.href}
      href={`/${locale}${l.href}`}
      aria-current={l.active ? "page" : undefined}
      onClick={() => setOpen(false)}
      className={cn(className, l.active ? "text-ink" : "text-muted")}
    >
      {l.label}
      {l.active && <Sparkle size={10} className="text-primary md:hidden" />}
    </Link>
  );

  return (
    <>
      <nav className="hidden min-w-0 flex-1 items-center gap-1 md:flex">
        {links.map((l) => link(l, "eyebrow shrink-0 rounded-full px-3 py-2 text-[0.62rem] transition-colors hover:bg-sky-soft/40"))}
      </nav>
      <ThemeToggle className="shrink-0" />
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="main-menu"
        aria-label={open ? t.app.closeMenu : t.app.menu}
        className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-ink md:hidden"
      >
        {open ? <X className="size-4" /> : <Menu className="size-4" />}
      </button>
      {open && (
        <nav
          id="main-menu"
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          className="absolute inset-x-0 top-full flex animate-rise flex-col border-b border-line bg-bg px-4 pb-3 md:hidden"
        >
          {links.map((l) => link(l, "display flex items-center justify-between border-b border-dashed border-line py-3.5 text-sm last:border-b-0"))}
        </nav>
      )}
    </>
  );
}
