"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import { calendarHref, personHref, yearHref } from "@/lib/routes";
import { ArchDays, Sun, Wheel } from "@/components/ornaments/ornaments";
import { segmentedGroup, segmentedItem } from "@/components/ui/segmented";

/*
 * A person's own bar, under the app header on all of their screens: back to People, their name, and their
 * three areas (the chart, a planned year and its calendar). On a phone the areas move to a bar at the bottom,
 * within reach of the thumb.
 */

type Area = "chart" | "year" | "calendar";
const ICON = { chart: Wheel, year: Sun, calendar: ArchDays };

/** `defaultYear` is the year the areas open on from the chart, where the URL names none. */
type Props = { id: string; name: string; defaultYear?: number };

export function PersonBar(props: Props) {
  const { t, locale } = useI18n();
  const areas = useAreas(props);
  return (
    <>
      <div className="sticky top-[var(--header-h)] z-20 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex h-[var(--person-bar-h)] max-w-5xl items-center gap-3 px-4 sm:px-8">
          <Link
            href={`/${locale}`}
            aria-label={t.app.nav.people}
            title={t.app.nav.people}
            className="-ml-2 grid size-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-sky-soft/40 hover:text-ink"
          >
            <ChevronLeft className="size-4" />
          </Link>
          <span className="display min-w-0 flex-1 truncate text-sm">{props.name}</span>
          <nav aria-label={props.name} className={cn(segmentedGroup, "hidden md:flex")}>
            {areas.map((a) => (
              <Link key={a.area} href={a.href} aria-current={a.active ? "page" : undefined} className={segmentedItem(a.active)}>
                <a.Icon size={15} /> {t.person.areas[a.area]}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {areas.length > 1 && (
        <nav aria-label={props.name} className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
          {areas.map((a) => (
            <Link
              key={a.area}
              href={a.href}
              aria-current={a.active ? "page" : undefined}
              className={cn("eyebrow flex flex-col items-center gap-1 pb-2 text-[0.55rem]", a.active ? "text-ink" : "text-muted")}
            >
              {/* The active area hangs from the bar's top line as an upside-down arch */}
              <span
                className={cn(
                  "-mt-px grid h-9 w-11 place-items-center rounded-b-full border border-t-0",
                  a.active ? "border-line-strong/70 bg-surface text-primary" : "border-transparent",
                )}
              >
                <a.Icon size={20} />
              </span>
              {t.person.areas[a.area]}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}

/** The person's areas with their links, and which one the URL is in. Year and Calendar need a planned year. */
function useAreas({ id, defaultYear }: Props) {
  const { locale } = useI18n();
  const rest = usePathname().slice(personHref(locale, id).length).split("/").filter(Boolean);
  const urlYear = Number(rest[0]) || undefined;
  const year = urlYear ?? defaultYear;
  const current: Area | null = !rest.length ? "chart" : urlYear ? (rest[1] === "calendar" ? "calendar" : "year") : null;
  const areas: { area: Area; href: string }[] = [
    { area: "chart", href: personHref(locale, id) },
    ...(year
      ? [
          { area: "year" as const, href: yearHref(locale, id, year) },
          { area: "calendar" as const, href: calendarHref(locale, id, year) },
        ]
      : []),
  ];
  return areas.map((a) => ({ ...a, Icon: ICON[a.area], active: a.area === current }));
}
