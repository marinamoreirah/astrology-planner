# Research: how to weigh the events of a year

Input for `lib/forecast/scoring.ts` (milestone 2, part 2). These are practitioner conventions, not empirically tested rules. The goal is a ranking an experienced astrologer would recognize, with every weight in one place so it can be tuned against real charts.

## What the sources agree on
1. **Speed of the transiting planet comes first.** Bernadette Brady (*Predictive Astrology*, as quoted in the Planetdance forum) ranks transits first by the frequency of the transiting planet: the slower it is, the more weight. Astro Cours: "the slower it is, the more structuring it is."
2. **Then the natal point, and personal points weigh more.** Brady's second rule favors aspects to faster natal planets and sensitive points. Astro Cours orders natal points as angles (ASC, MC, DSC, IC) > Sun and Moon > personal planets > social > transpersonal. A slow planet to a slow natal planet is largely generational: everyone born that year has it.
3. **Then the aspect.** Brady: conjunction = opposition > square = trine > sextile (and the minor aspects) > quincunx. Conjunctions and oppositions also get slightly wider orbs (Astro Cours).
4. **Tight orbs.** Transits use much tighter orbs than natal aspects: Jupiter and Saturn 1°–3°, Uranus to Pluto 1°–2° (up to 3° on angles), fast planets 0°30′–2° (Astro Cours). Closer means stronger everywhere.
5. **Repetition strengthens.** A transit that passes three times (direct, retrograde, direct) is the strong form, "the triptych" (Astro Cours).
6. **Stations on a natal point are loud.** A planet stationing within 1° of a natal point can become a dominant theme of the period (Augurine; Ptolemy treats stations as strengthening, Valens as weakening).
7. **Eclipses on natal points.** Conjunctions are the strongest eclipse contact; common orbs are 2°–3°, up to 5° on the Sun, Moon or angles. Eclipses come in series along one nodal axis (about 18 months per axis pair).
8. **The year's time lord filters everything.** In annual profections, transits to and from the lord of the year "carry disproportionate weight" (Kerykeion), and the lord's own stations and eclipses near it stand out. Transits are the weather; the profection is the terrain.
9. **Agreement between techniques raises confidence.** When transits, progressions and the solar return point to the same theme at the same time, the reading is more confident (Kerykeion). The solar return describes the year's climate but does not time events.

## Changes to the first draft
| Factor | Draft | After research |
|---|---|---|
| Aspect | trine 0.6, square 0.8 | conjunction = opposition 1.0; square = trine 0.8; sextile 0.5 (Brady) |
| Natal point | Sun, Moon, ASC, MC 3; personal 2; others 1 | angles and luminaries 3; ASC ruler 3; personal 2; Jupiter, Saturn 1; Uranus, Neptune, Pluto, node 0.5 (generational) |
| Orb | 2° for slow planets, 1° for Mars | keep, and allow 3° on the four angles; proximity still scales the weight |
| Stations | not scored | a station within 1° of a natal point or angle: ×1.5 on that cycle |
| Eclipses | flat weight 6 | conjunction to a natal point within 3° (5° for luminaries and angles) scores like a slow transit: Saturn's weight (8), with the lord-of-the-year and agreement bonuses (rule 8); other eclipses show on the calendar without score |
| Passes | +20% per extra pass | keep (three passes ×1.4) |
| Profection lord | +50% | keep, applied to transits to or from the lord, only when they perfect within that lord's profection year (birthday to birthday) |
| Uncertain birth time | not handled | angles (approximate time) and the Moon (unknown time) at half weight |
| Agreement | +30% solar return angular, +30% progression | keep as "agreement" bonuses, capped so one transit cannot dominate on bonuses alone |

## Decided
- **Trines weigh the same as squares**, following Brady (maintainer's decision, 2026-12-03). Psychological astrology often reads trines as quieter; the nature of the aspect (favorable or tense) still shows in the color of the event, not in its weight.

## Open choices for the maintainer
- **Order of the angles and luminaries.** Astro Cours puts the angles above the Sun and Moon; most sources treat them as equal. The draft keeps them equal.
- **Chiron.** It is not available in astronomy-engine yet (ADR 0002), so it stays out of scoring for now.

## Sources
- Planetdance forum, "Grading Transits by importance function": https://forum.jcremers.com/index.php?topic=673.0 (Brady's rules as quoted)
- Astro Cours, "Transits: complete guide": https://www.astro-cours.com/en/transits
- Kerykeion, "Profections and transits": https://kerykeion.net/content/learn-astrology/profections-transits-integration
- Kerykeion, "Eclipses on natal planets": https://kerykeion.net/content/learn-astrology/eclipse-on-natal-planets
- Augurine, "Stationary planets": https://www.augurine.com/learn/stationary-planets
- The Astrology Podcast, ep. 153, "Annual Profections": https://theastrologypodcast.com/transcripts/ep-153-annual-profections-an-ancient-time-lord-technique/
- Wikipedia, "Astrological transit": https://en.wikipedia.org/wiki/Astrological_transit
