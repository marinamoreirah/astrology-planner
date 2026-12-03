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
- **Content respects the arch:** inside a semicircle, content is centered (like the hero). Nothing left-aligned touches the curve, and rectangular blocks start only where the arch ends (in the drawer: the header is exactly one radius tall and the close button sits at the apex).
- Corner rays (`CornerRays`) and the star field (`StarField`) appear only in featured areas.

## Motion
Easing `cubic-bezier(0.22, 1, 0.36, 1)`. Twinkle 3.2s · open portal 0.9s · rise 0.7s with a 70ms stagger · float 5s. Everything stops under `prefers-reduced-motion`.

## Component library
- `src/components/ornaments`: vector ornaments.
- `src/components/ui`: `Button`, `Field` / `Input` / `DateInput` / `TimeInput` / `Select` / `Textarea` / `Choice`, `CityAutocomplete`, `OracleCard` / `Portal` / `SectionTitle`, `NatureBadge` / `Tag`, `Tabs`, `Tooltip`, `Drawer`, `ThemeToggle`, `LocaleSwitcher`.
- `src/components/astro`: `PlanetGlyph` / `SignGlyph` / `AspectGlyph` / `TransitFormula`, `MoonPhase` / `LunationChip`, `TransitCard` / `TransitCardCompact`, `IntensityMeter`, `CycleTimeline`, `EclipseMarker`, `PeriodSummaryCard`, `CalendarExplorer` (`YearTimeline`, `MonthGrid`, `WeekList`, `DayDetail`), `ChartWheel`, `PositionsTable`.

Every component that shows text reads it from the i18n dictionary (`useI18n()`); see [i18n.md](i18n.md).
