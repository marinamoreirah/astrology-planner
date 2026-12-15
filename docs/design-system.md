# Design system

The living version of this guide, with every component in every state, is the page at `/en/design-system` (or `/pt-BR/design-system`). Run `npm run dev` and open it.

## Concept
**An illustrated oracle deck brought to life.** Peach paper, fine blue line art, arches and portals, concave card corners, geometric uppercase titles.

**Yes:** 2D elements, vector icons and illustrations, rounded borders and portals, gentle animation.
**Never:** a generic SaaS or startup look: white cards with grey shadows, purple-to-pink gradients, glassmorphism, 3D icons, KPI dashboards, productivity-app tone.

## Color
Components use **semantic tokens only** (`bg-surface`, `text-ink`, `text-primary`, `bg-favorable`…), defined in `src/app/globals.css`. Raw `--brand-*` values exist only to build those tokens.

| Brand | Hex | Use |
|---|---|---|
| Paper | `#F6DECF` | main background (light) |
| Cream | `#FDF1E7` | surfaces, cards |
| Peach | `#ECC6B0` | sunken surface |
| Night | `#141B5C` | text, strokes, dark card |
| Cobalt | `#2340C4` | primary action |
| Cornflower | `#6E9BE8` | illustrated backgrounds, ornaments |
| Lavender | `#BBCDF5` | illustration fill |
| Abyss | `#0E1340` | dark mode background |

**Transit nature** is the color code of the whole app: Favorable = sage `#33705A` · Challenging = terracotta `#B9482F` · Mixed = gold `#87590F` · Eclipse = amethyst `#5B4E7A`. Dark mode uses the light variants (`#7FC4A8`, `#F08F72`, `#E8BC62`, `#C4B2EE`).

**Tinted surfaces** (`*-soft`): sage `#C8D8D2`, terracotta `#EAC0AF`, gold `#F1D49E`, amethyst `#D1CDDA`.
- Rule 1: perceptual distance (OKLab ΔE) **≥ 0.06** from the paper background. A luminance ratio alone is not enough: a tint with the same lightness and hue as the page disappears (an early terracotta tint measured 0.005).
- Rule 2: text on a tinted surface is night blue or the color's own `*-ink` tone (`#2D634F`, `#893523`, `#7C520E`, `#5B4E7A`), always ≥ 4.5:1. The muted violet-grey never goes on a tint.

**Elements** (sign glyph colors): Fire = terracotta, Earth = sage, Air = gold, Water = cobalt.

**Contrast:** night on paper 12:1; paper on abyss 13.7:1; every nature color ≥ 4.3:1 on cream (used for 11–12px bold labels).

## Type
- **Jost** (display and labels): titles 700, uppercase, 0.08em tracking. Labels (`.eyebrow`) 600, 11–12px, 0.18em tracking.
- **Crimson Pro** (reading): 17px, 1.55 line height. Italics mark themes and secondary data. Interpretation text is never uppercase.
- **Noto Sans Symbols** (glyphs): always followed by the text variation selector (U+FE0E) so they never render as emoji.
- Numbers and dates use tabular figures.

## Icons
1.25px stroke in a 24 viewBox, round caps, one color (`currentColor`), no fill except the sparkle and the dot.

Fixed roles: **Crystal** = positive impacts · **Comet** = negative impacts · **Eye** = watch out · **Key** = opportunities · **Constellation** = connections with the past · **Sparkle** = highlight and intensity.

The Moon is drawn for the **southern hemisphere** by default (waxing crescent lit on the left); `MoonPhase` takes a `hemisphere` prop.

## Shape
- **Oracle card** (`OracleCard`, `.notched`): concave corners plus an inner hairline. The default surface.
- **Portal** (`Portal`, `.portal`): an arch with a double hairline. One per screen, for the most important content.
- `.portal` becomes a semicircle only when the element is taller than half its width. For wide, short elements (tabs) use `.portal-wide`, a half ellipse that never leaves a flat segment on top.
- Radii: 6 / 12 / 20 / arch. Buttons are pills.
- **Continuity:** an arch always grows out of a line, with no closing border and no second frame. Active tab = an arch with no bottom border, rising from the baseline. Keyboard focus recolors the stroke itself to cobalt.
- **Content respects the arch:** inside a semicircle, content is centered (like the hero). Nothing left-aligned touches the curve, and rectangular blocks start only where the arch ends (for example the hero portal).
- Corner rays (`CornerRays`) and the star field (`StarField`) appear only in featured areas.

## Motion
Easing `cubic-bezier(0.22, 1, 0.36, 1)`. Twinkle 3.2s · open portal 0.9s · rise 0.7s with a 70ms stagger · float 5s. Everything stops under `prefers-reduced-motion`.

## Component library
Reuse before you build. Before writing new markup, check whether one of these already does the job or can take a prop.

- `src/components/ornaments`: vector ornaments and `StarField`. `Wheel`, `Sun` and `ArchDays` are the icons of a person's Chart, Year and Calendar areas.
- `src/components/ui`:
  - `Button` (variants primary, ink, outline, ghost; `asChild` for links).
  - `Field` wraps any control with a label, hint and error. Controls: `Input` (with `leadingIcon`), `DateInput`, `TimeInput`, `Textarea`, `Choice` (option cards with a short explanation each), and `CityAutocomplete`, which is built on `Input`.
  - `OracleCard` (tones paper and ink, optional corner rays), `Portal` (optional `stars`), `ArchMedallion` (small arched glyph tile), `SectionTitle`.
  - `NatureBadge`, `Tag`, `Tabs`, `Tooltip`, `Modal` (bottom sheet on mobile; from md up a centered window, up to 600px wide, with a semicircular top), `ThemeToggle`, `LocaleSwitcher`.
  - `Segmented` (a choice between views as pressed buttons) and its classes `segmentedGroup` / `segmentedItem` for links. Every pill switch uses them: language, glossary highlight, a person's areas, timeline or list, timeline or months. The arched `Tabs` are kept for the calendar's zoom, so a pill changes what you see and an arch changes the scale.
- `src/components/app`: `AppHeader` (a menu on phones), `PageMain` (the centered column), `StepTitle` and `StepArrow` (a period's title between round arrows, links or disabled), `QueryLink` and `useNavigate` (change the query string in place, for state kept in the URL), `Notice` (info, warning), `EmptyState`, `PageSkeleton`.
- `src/components/people`: `PersonForm` (create and edit), `PersonCard`, `PlanAnotherYear` (the portal that adds a planned year), `PersonBar` (a person's bar under the header, and their areas at the bottom on phones).
- `src/components/glossary`: `Glossary` (the page body), `GlossaryText` (wrap a reading's text to highlight its terms with the `marker` utility and a short definition), `GlossaryOff` (turns the highlight off below it; `Tooltip` already applies it), `GlossaryHighlightToggle`.
- `src/components/readings`: `WriteReadings` (the plan's missing readings, by batch) and `WriteReadingButton` (one reading, or several, written or written again; inside a plan only). Display components import the button; they never call the readings route themselves.
- `src/components/astro`:
  - Glyphs: `PlanetGlyph`, `SignGlyph`, `AspectGlyph`, `TransitFormula`.
  - Moon: `MoonPhase`, `LunationChip`, `EclipseMarker`.
  - Readings: `TransitCard`, `TransitCardCompact`, `TransitList` (compact cards that open the full reading and, with `calendarBase`, their day in the calendar; `dense` makes them smaller, for a narrow column), `TransitMedallion`, `IntensityMeter`, `CycleTimeline`, `PeriodSummaryCard` (year, month, week; without a summary its portal offers to write one; with `calendarBase` its key dates open their day; `aside` goes under the portal, beside the reading on wide screens). `KeyTransits` (the Year area's timeline or list).
  - Calendar (`components/astro/calendar/`): `CalendarExplorer` reads the zoom and day from the URL and holds the bar; it is built from `YearTimeline` and `YearMonths` (year), `MonthGrid` and `MonthTransits` (month: the key transits active in it, as dense `TransitList` cards in the summary's `aside`), `WeekSummary` and `WeekList` (week), `DayDetail` and `WeekStrip` (day). They share `DayCell`, `Legend` and `DayText`, and a `CalendarTo` function that says where a zoom and day lead.
  - Chart: `ChartWheel`, `PositionsTable`.

Shared helpers:
- `NATURE_STYLES` (`src/lib/nature-styles.ts`) is the only map from a transit's nature to classes: `text`, `fill`, `tinted`, `band`, `stroke`. Never write `text-favorable` and friends by hand in a component.
- `stagger(i)` (`src/lib/motion.ts`) sets the index for cascading `animate-rise` and `animate-twinkle`.
- Theme utilities instead of arbitrary values: `rounded-sm|md|lg`, `shadow-card`, `shadow-focus`, `ease-gentle`.

Every component that shows text reads it from the i18n dictionary (`useI18n()`); see [i18n.md](i18n.md).
