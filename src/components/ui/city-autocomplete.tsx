"use client";

import { useId, useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";

export type City = { name: string; region: string; country: string; lat: number; lon: number; tz: string };

/**
 * Birth city search. From milestone 1 the list comes from the offline GeoNames dataset;
 * for now the options arrive as a prop.
 */
export function CityAutocomplete({
  cities,
  value,
  onChange,
  id,
  placeholder,
}: {
  cities: City[];
  value: City | null;
  onChange: (c: City | null) => void;
  id?: string;
  placeholder?: string;
}) {
  const { t } = useI18n();
  const auto = useId();
  const inputId = id ?? auto;
  const [query, setQuery] = useState(value ? `${value.name}, ${value.region}` : "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const q = query.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
    if (q.length < 2) return [];
    return cities
      .filter((c) => c.name.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().includes(q))
      .slice(0, 6);
  }, [query, cities]);

  const pick = (c: City) => {
    onChange(c);
    setQuery(`${c.name}, ${c.region}`);
    setOpen(false);
  };

  return (
    <div className="relative">
      <MapPin className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
      <input
        id={inputId}
        role="combobox"
        aria-expanded={open && results.length > 0}
        aria-controls={`${inputId}-list`}
        aria-autocomplete="list"
        autoComplete="off"
        value={query}
        placeholder={placeholder ?? t.form.cityPlaceholder}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(0);
          if (value) onChange(null);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (!results.length) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => (a + 1) % results.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => (a - 1 + results.length) % results.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            pick(results[active]);
          }
        }}
        className="h-12 w-full rounded-[var(--radius-md)] border border-line bg-surface pl-10 pr-4 font-serif text-[1.05rem] text-ink placeholder:text-faint focus:border-primary focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_22%,transparent)] focus:outline-none"
      />
      {open && results.length > 0 && (
        <ul
          id={`${inputId}-list`}
          role="listbox"
          className="absolute z-30 mt-2 w-full overflow-hidden rounded-[var(--radius-md)] border border-line bg-surface py-1 shadow-[var(--shadow-card)] animate-rise"
        >
          {results.map((c, i) => (
            <li
              key={`${c.name}-${c.region}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); pick(c); }}
              onMouseEnter={() => setActive(i)}
              className={cn("flex cursor-pointer items-baseline justify-between gap-3 px-4 py-2.5", i === active && "bg-sky-soft/45")}
            >
              <span>
                {c.name}
                <span className="text-muted">, {c.region}</span>
              </span>
              <span className="eyebrow text-[0.6rem] text-faint">{c.tz.split("/").pop()?.replace("_", " ")}</span>
            </li>
          ))}
        </ul>
      )}
      {value && (
        <p className="mt-1.5 text-sm italic text-muted tabular-nums">
          {value.lat.toFixed(2)}°, {value.lon.toFixed(2)}° · {t.form.timeZone} {value.tz}
        </p>
      )}
    </div>
  );
}
