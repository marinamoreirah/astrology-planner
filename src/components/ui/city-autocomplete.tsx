"use client";

import { useEffect, useId, useState } from "react";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import { cityLabel, type City } from "@/lib/people/types";
import { Input } from "./field";

const SEARCH_DELAY_MS = 150;

/** Birth city search over the offline GeoNames extract, served by /api/cities. */
export function CityAutocomplete({
  value,
  onChange,
  id,
  name,
  placeholder,
}: {
  value: City | null;
  onChange: (c: City | null) => void;
  id?: string;
  /** Form field name: the chosen city is submitted as JSON in a hidden input with this name. */
  name?: string;
  placeholder?: string;
}) {
  const { t } = useI18n();
  const auto = useId();
  const inputId = id ?? auto;
  const [query, setQuery] = useState(value ? cityLabel(value) : "");
  const [results, setResults] = useState<City[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  // Search after a short pause in typing; abort the request if the query changes meanwhile
  useEffect(() => {
    if (value || query.trim().length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/cities?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        setResults(await res.json());
        setActive(0);
      } catch {
        // aborted or offline: keep the previous results
      }
    }, SEARCH_DELAY_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, value]);

  const pick = (c: City) => {
    onChange(c);
    setQuery(cityLabel(c));
    setOpen(false);
  };

  const shown = open && !value && query.trim().length >= 2 ? results : [];

  return (
    <div className="relative">
      <Input
        leadingIcon={<MapPin />}
        id={inputId}
        role="combobox"
        aria-expanded={shown.length > 0}
        aria-controls={`${inputId}-list`}
        aria-autocomplete="list"
        autoComplete="off"
        value={query}
        placeholder={placeholder ?? t.form.cityPlaceholder}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          if (value) onChange(null);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (!shown.length) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => (a + 1) % shown.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => (a - 1 + shown.length) % shown.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            pick(shown[active]);
          }
        }}
      />
      {name && <input type="hidden" name={name} value={value ? JSON.stringify(value) : ""} />}
      {shown.length > 0 && (
        <ul
          id={`${inputId}-list`}
          role="listbox"
          className="absolute z-30 mt-2 w-full overflow-hidden rounded-md border border-line bg-surface py-1 shadow-card animate-rise"
        >
          {shown.map((c, i) => (
            <li
              key={`${c.name}-${c.region}-${c.country}-${c.lat}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(c);
              }}
              onMouseEnter={() => setActive(i)}
              className={cn("flex cursor-pointer items-baseline justify-between gap-3 px-4 py-2.5", i === active && "bg-sky-soft/45")}
            >
              <span>
                {c.name}
                <span className="text-muted">, {[c.region, c.country].filter(Boolean).join(", ")}</span>
              </span>
              <span className="eyebrow shrink-0 text-[0.6rem] text-faint">{c.tz.split("/").pop()?.replace("_", " ")}</span>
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
