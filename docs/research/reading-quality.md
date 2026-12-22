# Research: why the readings repeat, and what to change

> **History.** This was the first review, kept for reference. Its plan was replaced by [reading-quality-plan.md](reading-quality-plan.md) on 2026-12-22, after a rewrite experiment based on it made the readings worse.

Input for a reading-quality pass on `lib/astro`, `lib/forecast`, `lib/brain` and the prompts in `docs/prompts`. It comes from reviewing the readings stored for one real chart in December 2026 (the year, both periods, ten key transits, twelve months, 52 weeks and 365 days, written in pt-BR) with the eye of a practicing astrologer. The chart's facts were checked against the engine on 2026-12-20. Nothing here is built yet; the maintainer picks what goes in and in what order.

## What the review found
The texts are fluent and their dates agree with each other. They repeat because of how the model is taught to read the chart, not because of the wording.

- **One house, one theme.** The chart has the Sun, Venus, Mercury and Mars in Leo in the 10th house. Each transit to one of them is its own reading, and each reading knows only the natal house, so nine of the ten key transits talk about career. In the twelve months, "profissional" appears 34 times and "favorece" 104 times.
- **The background is retold every month.** Each month receives the same slow transits and explains them again. Pluto opposite the Midheaven appears in ten of twelve months, always as "pressure on your position".
- **Every lunation gets a line.** The prompt asks for the natal house of every Moon, so each month lists all four phases: 25 quarter Moons in a year, most of them touching nothing.
- **The month has no middle layer.** Month facts carry slow transits, Moons, stations and ingresses, and no fast contacts (`DETAIL.month.daily` is false in `facts/span.ts`). The slow transits barely change from January to December, so the model has little that is new to say about any given month. Mars enters as a transit but competes with the slow planets for eight places.
- **The reference reading became a template.** Every reading has the same shape: three positives, two or three negatives, and "in the first pass... in the second... in the last".
- **Caution everywhere.** "Tende a", "costuma" and "favorece" in nearly every sentence, plus six "talk to a professional" notes across the months. Each rule makes sense on its own; together they flatten the text.

## Weeks and days
A second review read a random sample of 15 weeks and 100 days from the same chart (all 52 weeks and 365 days were written), and counted patterns across all of them.

- **Weeks retell the month.** Pluto opposite the Midheaven is in all 52 weeks and "regente do ano" in all 52; "pano de fundo" opens 33. A week body averages 844 characters, almost as long as a month body (884), though it covers a quarter of the time.
- **Days are a Moon report.** 361 of 365 day readings are built on the Moon's sign, house and aspects. The Moon repeats the same sign and the same aspects every 27 days, so the same day comes back about thirteen times a year: "a Lua em Sagitário, na sua casa 2, faz trígono com o seu Sol, Vênus, Mercúrio, Marte e Júpiter" appears almost word for word on February 2, May 22, August 12, September 8 and November 29.
- **The stellium again.** One Moon aspect to the four Leo planets is spelled out as four ("em quadratura com o seu Sol, Vênus, Mercúrio e Marte") in 61 days.
- **The lord of the year is inflated.** The Moon touches the natal lord every few days, and each touch is flagged, so 119 days mention "regente do ano".
- **Same words every day.** "Favorece" in 357 of 365 days, "conversa" in 276.
- **Moon formulas.** Moon and Saturn always means "cobrança e cansaço"; Moon and Jupiter always means "promessas exageradas".
- **Gender slips** (the person's gender is not in the facts, and the model guessed masculine): "para se sentir seguro" (week of March 14), "confiante e generoso" (December 21).

## Length and layout
| Reading | Today | Proposed |
|---|---|---|
| Month body | 3 to 6 sentences, up to 1,200 characters (884 on average) | 3 to 4 sentences, up to about 600, in two paragraphs |
| Week body | same schema as the month (844 on average) | 2 to 3 sentences, up to about 350, one paragraph |
| Month and week lists | up to 4 bullets each | 2 or 3 bullets; a fourth only when it adds something new |
| Month and week dates | up to 8 | month: the 4 or 5 dates that matter; week: only days with something of their own |
| Transit summary | up to 900 characters | keep, in two paragraphs: what it is, then how it unfolds |
| Day | up to 420 characters (288 on average) | keep the length; change the content (below) |

- **Paragraphs.** Bodies and summaries are rendered as a single paragraph (`components/astro/period-summary.tsx` and `components/astro/reading.tsx`). Ask the model for paragraphs of two or three sentences separated by a blank line, and render each as its own paragraph. The schema describes the shape in its `describe()` text, and the limits drop in `lib/brain/schemas.ts`.
- **Week schema of its own.** The year, months and weeks share `periodSummarySchema` today; they get shorter limits and a body that says only what is new that week.

## Changes for weeks and days
- **The day starts from what is distinctive**: a slow transit perfecting, a station, a lunation, a contact from the Sun, Mercury, Venus or Mars. The Moon gives the tone in one clause, not the topic.
- **Quiet days stay short.** In the reviewed year, 122 of 365 days have nothing but the Moon (no exact transit, lunation, station, ingress or fast contact). On those days, the day says so in one sentence about the house it crosses, or gets no written reading at all and shows only the Moon's house in the calendar.
- **One aspect to a cluster is one aspect**: "a Lua passa pelo seu grupo de planetas em Leão".
- **The Moon does not raise the lord of the year.** Its contacts to the natal lord stop being flagged (`involvesLord` in `forecast/year.ts`); the flag stays for the Sun, Mercury, Venus and Mars.
- **Weeks receive the month's reading** (or its summary) and say only what is new: an exact pass, a station, a lunation, the fast contacts that trigger the month's stories.
- **Banned formulas.** The prompt asks for varied verbs and lists the Moon formulas above as overused.

## Astrological gaps
1. **No IC and no Descendant.** The engine's natal points include `asc` and `mc` only. Pluto conjunct the IC reaches the model as "Pluto opposite the Midheaven" and is read as career. In the reviewed chart, Pluto crosses the IC while the profection is also on the 4th house: home and family are probably the central story of 2025–2027, and no transit reading develops it.
2. **No rulerships.** The model is not told what each natal planet rules. With a Scorpio Ascendant, Mars rules the chart, Venus rules the 7th and 12th, Mercury the 8th and 11th, and the Sun rules the Midheaven. Jupiter on Venus is also about partnership; Saturn trine Mars is about the body and personal direction. Rulerships are what tell four transits to the 10th house apart.
3. **No house for the transiting planet.** `TransitFacts` gives the natal point's house only. In 2027 Saturn crosses the 6th all year while it trines the 10th-house planets, which says recognition comes from steady daily work; Neptune crosses the 5th, Uranus the 7th and Pluto the 4th.
4. **The Ascendant ruler is weighed but never named.** `scoring.ts` weighs it like an angle; the facts do not tell the model which planet it is.
5. **The midlife transits rank too low.** In the reviewed year, Neptune square natal Neptune (exact 2027-05-01 and 2027-09-21) ranks 23rd with intensity 1, and Pluto square natal Pluto (in orb from 2026, exact in 2028) ranks lower still; only ten transits become key transits. `NATAL_WEIGHT` gives generational natal planets 0.5, which is right for other planets touching them and wrong for a planet aspecting its own place. Uranus opposite Uranus comes later for this chart (2030–2031).
6. **The lord of the year is a label.** The readings name it without saying where it sits natally, what it rules, or that it is the same planet making the year's main transits. The year reading also mixes up the profection and the solar return.
7. **The natal chart itself is missing.** No natal aspects, dignities or groups of planets reach the model, so it reads each planet the way it would read anyone's.

## Changes to the engine and the facts
- Add the IC and the Descendant as natal points, so oppositions to the angles read as conjunctions to their opposite.
- Send each natal point's rulerships with the transit (`natalPoint.rules: number[]`).
- Send the natal house the transiting planet is crossing (`transitingHouse`).
- Mark the Ascendant ruler in the facts.
- Group transits from one planet to a cluster of natal planets (a stellium, or points within a few degrees) into one story with chapters, one per natal planet. In the reviewed chart, the Sun, Mercury, Venus and Mars sit between 26° and 29° Leo: Saturn makes four trine cycles to them and Jupiter four conjunction cycles, eight of the year's top thirteen transits.
- Send a short natal portrait with every reading: rulerships of the houses, Ascendant ruler, tight natal aspects, planets in domicile or exaltation, and clusters.
- Score a slow planet's aspect to its own natal place (Neptune square Neptune, Pluto square Pluto, Uranus opposite Uranus, the Saturn returns) as a personal transit, not a generational one.
- Describe the lord of the year fully: natal sign, house and rulerships, and which of the year's transits it makes.
- Give month facts a summary of the year (its main stories and where each stands), so a month can say only what is new.
- Keep the New and Full Moons in month facts, and send the quarter Moons only when they touch a natal point. Lunations that touch a point or are eclipses would leave months empty: the reviewed year has 14 of them, and none from March to May.
- **Selected fast contacts for the month** (see below).

### Fast contacts in the month
Five to ten per month, chosen this way:
- No Moon: it already shows in the month's phases.
- The Sun, Mercury, Venus and Mars, conjunctions and oppositions first, to the personal points and the four angles. The reviewed year has 14 to 30 such contacts a month without the Moon, but only 1 to 13 conjunctions and oppositions, so squares fill a thin month.
- Triggers first: a fast planet crossing a natal point that a slow transit is touching that year. In the reviewed chart, the Sun crossing the Leo planets in August while Saturn trines them marks the weeks when the year's story is loudest.
- Contacts involving the lord of the year (week facts already mark them).
- A fast planet stationing on a natal point, such as Mercury or Venus turning retrograde on one: these last weeks and weigh more than a passing contact.
- Mars gets places of its own, outside the competition with the slow planets, since it sets the month's pace of action.

## Changes to the prompt
- Ask the year reading for two or three main stories; months say which chapter of each story the person is in.
- Mention a background transit in a month only when it changes: it perfects, stations, starts or ends.
- When a month's slow transits all touch one area, look at what its contacts, stations and lunations stir in other houses.
- Drop the instruction to place every lunation.
- Replace the single reference reading with guidance on shape, so readings vary in length and structure.
- Keep tendency language where it matters, not in every sentence.
- At most one "talk to a professional" note per reading, and only when the topic calls for it.
- Add reflection questions ("What at home needs to end for the rest to settle?").
- Tie cycles to memories: "the cycle opened in 2007" becomes "what you started around age 20".
- **Ethics rule:** never mention death, illness or loss of people close to the person, not even as a possibility. The prompt today forbids medical advice but says nothing about forecasting serious events in other people's lives.
- **Form of address:** an optional field on the person (feminine, masculine or neutral) for pt-BR, so the text never guesses. The reviewed readings wrote "você pode ficar mais duro", a masculine guess the facts could not support. The name stays out of the facts.

## Expected changes in the readings
- Less repetition: the reviewed year stops being "career" in nine of ten transits and shows home and family, partnership, body and creativity.
- More personal readings: each transit is read through that planet's role in this chart.
- One continuous story: months move the year's stories forward instead of retelling them.
- Months with dates and topics of their own, from the selected fast contacts.
- Shorter, denser months, without lunations that touch nothing.
- More room for reflection, from the questions and the cycles tied to memories.
- Safer readings, without gender mistakes.
- **Cost:** stored readings go stale (bump `ENGINE_VERSION` in `lib/astro/natal.ts`, the only version readings are stored under today) and are rewritten with the person's key. Each request grows a little with the natal portrait and the year summary.

## Suggested order
1. IC and Descendant, rulerships and the transiting planet's house in the facts. Highest impact for the least work.
2. Prompt: ethics rule, no retelling of the background, only lunations that touch something, no fixed template.
3. Grouping transits to a cluster into one story.
4. Year summary in the month facts, and selected fast contacts.
5. Natal portrait, lord of the year in full, midlife transits.
6. Form of address on the person (form field, dictionaries, migration, backup format).

## Open choices for the maintainer
- How close natal planets must be to count as one cluster (same sign and house, or within a set number of degrees).
- Whether the midlife transits enter the key transits or only the year reading.
- How many fast contacts a month carries, and whether Mars stays a slow transit as well.
- Whether reflection questions get their own field in the reading schema or stay inside the text.
