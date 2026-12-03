import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Person } from "@/lib/people/types";
import type { SignId } from "@/lib/astro/symbols";
import { fmtDayMonthYear } from "@/lib/format";
import { ArchMedallion, OracleCard } from "@/components/ui/card";
import { SignGlyph } from "@/components/astro/glyphs";

/** A person in the people list: Sun sign, name, birth details and number of plans. Links to the person. */
export function PersonCard({ person, sunSign, href, t }: { person: Person; sunSign: SignId; href: string; t: Dictionary }) {
  return (
    <Link href={href} className="group block rounded-lg focus-visible:outline-offset-4">
      <OracleCard pad="sm" className="transition-transform duration-300 group-hover:-translate-y-0.5">
        <div className="flex items-center gap-4">
          <ArchMedallion className="border-line bg-sky-soft/50 text-primary">
            <SignGlyph id={sunSign} />
          </ArchMedallion>
          <div className="min-w-0 flex-1">
            <h3 className="display text-lg">{person.name}</h3>
            <p className="text-sm text-muted">{t.people.born(fmtDayMonthYear(t, person.birthDate), person.city.name)}</p>
            <p className="eyebrow mt-1 text-[0.6rem] text-faint">{t.people.plansCount(person.planYears.length)}</p>
          </div>
          <ChevronRight aria-hidden className="size-4 shrink-0 text-faint transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-ink" />
        </div>
      </OracleCard>
    </Link>
  );
}
