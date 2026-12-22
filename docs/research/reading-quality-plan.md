# Reading quality: a second look and a new plan

Written 2026-12-22. It reviews [reading-quality.md](reading-quality.md) (the first research), the rewrite experiment that followed it (`mockups/reading-quality/`, outside git) and the readings stored for the person in the local database (1 year, 2 periods, 10 transits, 12 months, 53 weeks, 365 days, pt-BR, `claude-sonnet-5-5`). Nothing here is built. The maintainer decides what goes in and in what order.

## What the product needs
1. Granularity that deepens as the span shrinks: the year reads the slow planets, the month the stations, lunations and Mars, the week and the day the Sun, Mercury, Venus, Mars and the Moon. All of it ties into one story for the year.
2. Readings built from this chart, never from a generic one.
3. Insights a person can check in their own day: concrete enough to notice, open enough to reflect on.
4. Astrological ethics: no prediction of events, no fear, no verdicts about who the person is. Astrology as a mirror for self-knowledge.
5. A voice that is natural, warm, close and very easy to read.

## Why the readings fall short today
The model writes well. The problem is what it receives and how it is asked.

### 1. Each reading is written alone
`generate.ts` makes one call per reading, and no call sees any other reading. The month does not know what the year said, the week does not know the month, the day does not know the week. With no shared story, each reading rebuilds the background from scratch. That is why Saturn square the Ascendant appears in 41 weeks and "Vênus, regente do ano" in 116 days. The repetition comes from the architecture, not the wording.

### 2. The model never sees the natal chart
The facts carry one natal point per transit (name, sign and sometimes house). The model does not know where the other planets are, which houses each planet rules, the natal aspects, or the house the transiting planet crosses. Without this it can only read "Saturn on the Ascendant" the way a textbook does, which fits anyone with that transit. This is the main cause of the generic tone.

### 3. Days and weeks receive labels, not material
A day's facts are four slow transits (noise for one day), the Moon's sign and house, and a list of strings such as "Lua em sextil com o seu Marte". A contact carries no house, no rulership and no link to the year's stories. Given that, the model can only write "o dia favorece conversas" (357 of 365 days contain "favorece", 307 contain "conversas", 111 open with "A Lua em").

### 4. The fast planets are incomplete and unranked
Fast contacts cover the Moon, Sun, Mercury and Venus. Mars is scored as a slow transit, so it competes with Saturn for places. The engine finds 947 contacts a year and sends them all, unranked. A Moon trine is given the same weight as the Sun crossing a planet that Saturn is also touching that year, which is the trigger a professional would look for first.

### 5. The prompt pulls in two directions
- "Tendency, never certainty" in every sentence, plus "suggest, never prescribe", produces hedged, flat prose.
- One reference reading, always with the same four lists, became a template.
- The ethics rules cover medical, legal and financial advice only. Nothing addresses fear, fatalism, verdicts about personality, or forecasts about other people.

### 6. Ethics failures found in the stored readings
- **Tiredness treated as a medical matter:** "em caso de sintomas persistentes vale conversar com um profissional de saúde" (February, the week of April 4, two transits). This links a transit to symptoms. A professional would not bring illness into a reading that did not ask for it.
- **A vocabulary of pressure:** "cobrança" appears 91 times. Add "pressão", "peso" and "cansaço", and the hard transits read as burdens instead of growth.
- **Gendered words about the reader:** "seguro", "criticado". The person's gender is not in the facts.
- **Death and loss of family:** these did not reach the stored readings, but they appeared in the first research's own reading of Pluto on the IC ("perda de um dos pais"). Nothing in the prompt forbids them.

## Why the first plan made the experiment worse
The experiment added an LLM-written natal portrait, the levels above, a planning step and "depth" instructions. Depth improved and other things got worse.

1. **Verdicts about the person.** The portrait was written as fact ("Você aprendeu a se proteger com uma imagem firme..."), and every later reading repeated it. That is the deterministic reading ethics asks us to avoid. It also compounds errors: an interpretation the LLM wrote once becomes a "fact" for every reading after it.
2. **Prose handed down from level to level.** Passing the full text of the readings above taught the model to reuse their images. "A imagem de quem dá conta de tudo" appeared in the transit, the month and the week.
3. **Jargon as the argument.** "Como a oposição natal entre Marte e Urano sugere" explains the chart to the astrologer, not the person to themselves.
4. **Conflicting instructions.** The new block "takes priority over the previous ones" while the voice rules and schemas stayed. The model followed both by turns. Titles and dates broke the app's formats.
5. **Invented support.** "Vênus traz apoio" had no contact behind it: the model filled gaps in the facts with interpretation.
6. **Length as the target.** The first round cut text to fight repetition and lost the explanation. The second added it back by length (1,200 to 1,500 characters for a transit).
7. **6× the cost for a day.** Each day used about 28,600 input tokens, against about 4,700 today. Across 365 days that is about 10 million input tokens a year per person.
8. **No measure.** The comparison was one example per level, judged by eye, so there was no way to tell what helped and what hurt.

The lesson: the fix belongs in the facts and the architecture first, and the prompt comes after. The engine must hand over a chart already read, deterministically: who the person is in astrological terms, which stories are running, and what each day touches. The model's job is to write, not to work out what matters.

## What a professional does that the app does not
Practice sources agree on a method (references at the end):
- **Speed sets the weight.** Slow planets carry the chapter; fast planets set the mood and **act as triggers**: the days when a slow story shows itself in a concrete scene.
- **A transit is read through the natal planet's role in this chart:** its sign and house, the houses it rules, and its aspects. Two people with the same transit live different stories because their rulerships differ.
- **The house the transiting planet crosses** says where the pressure or the help comes from.
- **Ethics** (NCGR and ISAR, summarized by practitioners): no death of the client or people close to them, no disasters, nothing that causes harm through fear. Respect the person's free will. Evolutionary astrology (Steven Forrest, a founding member of ISAR's ethics committee) reads transits as choice points: the chart describes the question, and the person writes the answer.
- **The Barnum effect:** vague, flattering descriptions feel accurate to anyone. A reading is personal only if it would not fit someone else's chart. This gives us a test: the **swap test**.

## The new plan
Five blocks, in order. Each lands as its own PR, measured against the same eval before merging.

### Block 0 · An eval before any change
Nothing changes in the app until there is a way to measure it.
- **Fixed sample:** two or three charts (the local person plus fictional ones in `src/test/`), with the year, 2 transits, 2 months, 4 weeks and 14 days each. The days are chosen to include quiet days, triggers and lunations.
- **Automatic metrics**, free, run on any set of readings:
  - repetition: 5-word sequences shared by many readings of a kind (at least one in 36 readings, never fewer than 3), the share of distinct openings, the frequency of words such as "favorece", "conversas" and "cobrança";
  - ethics: a word list (below), and gendered adjectives with the reader as their subject;
  - form: length and astrological terms per 100 words.
- **Swap test (LLM judge):** give a judge two natal charts (the person's and a fictional one) and the reading with its astrological terms hidden, and ask which chart it was written for. Hiding the terms keeps the judge from matching names ("your Ascendant in Cancer"): only what the text says about the person's life is left. A reading built from the chart is matched; a generic one is a coin flip. Each reading is tested against two fictional charts.
- **Rubric (LLM judge, 1 to 5):** specificity, verifiability (does it name something the person can notice?), story (does it carry the year's thread?), ethics, clarity.
- **Blind review by the maintainer:** a page in `mockups/` with pairs (A/B, without saying which is new) for a vote.
- **Cost:** reading the stored text is free. The judge and the new readings in the sample cost a few dollars per round, with the person's key, only with the maintainer's go-ahead.

### Block 1 · Ethics guardrails (small, can go first)
- **An ethics section in both prompts**, written as principles plus examples:
  - Astrology describes themes, questions and timing. It does not foretell events.
  - Never death, illness, accidents, pregnancy, separation or betrayal, for the person or anyone else, not even as a possibility.
  - Never the health of other people. The body appears as energy, rhythm and rest, never as symptoms.
  - Never a verdict about who the person is. Traits are offered as hypotheses: "talvez você reconheça...", "repare se...".
  - Hard transits are read as growth and work, never as punishment, karma or bad luck.
  - The choice always stays with the person, and no outcome is promised.
  - Suggest a professional only when the person's goals raise the topic, never because of a transit.
- **A deterministic check** next to the voice rules (`lib/voice`): a list of banned words and contexts (morte, falecimento, doença, sintoma, acidente, cirurgia, gravidez, traição, divórcio, destino, carma, inevitável, "vai acontecer", and their English equivalents). A hit triggers the existing rewrite, so it adds no extra call when the text is clean.
- **Form of address:** an optional field on the person (feminine, masculine, neutral) used only in pt-BR, so the text never guesses. Neutral keeps today's rule.

### Block 2 · The engine reads the chart (no LLM, highest leverage)
All of this is deterministic, tested and cheap. It replaces the LLM-written portrait from the experiment.
- **Natal points complete:** add the IC and the Descendant. Every point carries its sign, its house, the **houses it rules** and its tight natal aspects. Mark the Ascendant ruler and the lord of the year with their sign, house and rulerships.
- **Each transit carries:** the house the transiting planet crosses, the rulerships of the natal point, and the **thread** it belongs to (below).
- **Clusters:** natal planets within a few degrees in the same sign count as one group. One transit to the group is one story with chapters.
- **Self-aspects as personal:** Saturn to Saturn, Neptune square Neptune, Pluto square Pluto, Uranus opposite Uranus. Scored as personal transits, not generational ones.
- **Mars joins the fast planets** in the daily contacts, with its own places in the month.
- **Every fast contact carries meaning material:** the natal point's house and rulerships, the house of the fast planet, and `triggers: threadId` when it touches a point a slow transit is touching that year.
- **Ranking per day:** a deterministic score picks each day's **main event** (exact slow transit > station > eclipse/lunation on a point > trigger > fast contact to the Sun, Moon, Ascendant ruler or lord of the year > the rest) and at most one or two secondary ones. The four slow transits leave the day's facts; only the thread of the day remains.
- **Quiet days are named:** when no event passes a minimum score, the day is marked `quiet` and carries only the Moon's house.
- **A table of meanings:** short entries for each planet in each house, each house ruler in each house, and pairs of planets in aspect, in pt-BR and en. They are drafted by the model and reviewed by the maintainer. The engine looks up the exact entries a reading needs by key and sends them with the facts. This gives the model the knowledge a RAG would, with interpretations checked once and no similarity search.

### Block 3 · One story for the year (threads)
This is the core of "everything connected in one narrative".
- **Threads, computed by the engine:** the year's 3 to 5 main stories. Each groups transits by the natal point or the house they touch (for example "the Ascendant and the 7th house: Saturn square the Ascendant, Saturn square the Moon"). Each thread has an id, its transits, its chapters (dates of the passes, stations, eclipses on the axis) and the houses involved.
- **The year writes the story bible**, stored with the year reading. For each thread:
  - what it is about in this chart, in two sentences;
  - the reflection question that runs through it;
  - **3 or 4 images or situations reserved for it**, a different set per thread.

  Later readings receive this summary, never the year's full text.
- **Months** receive the bible and the month's chapter of each thread ("Saturn square the Ascendant: first pass on June 1"). They write only what moves forward. A background transit is mentioned only when it changes (it perfects, stations, starts or ends).
- **Weeks** receive the month's theme and threads (a short summary), plus the week's events. They show where the theme shows up in practice.
- **Days** receive the thread their main event triggers, if any, plus a one-line summary of the week.
- **Memory against repetition:** each stored reading keeps the images and situations it used (a short field written by the model, not shown on screen). The next readings at the same level receive the list of what was used recently and must vary.

### Block 4 · Prompts, schemas and examples per level
Each level gets one job and its own instructions. The current single prompt plus one task line becomes a shared base (who is speaking, ethics, voice, terms) plus one block per level.

| Level | Job | Shape |
|---|---|---|
| Year | The arc: the threads and how they relate | 3 or 4 short paragraphs; one question per thread |
| Transit | Explain one thread in depth: what it means, which part of this chart it touches, how it can show up, what helps | 2 or 3 paragraphs; the lists stay, with 2 or 3 items and no fixed count |
| Month | The month's chapter: what moves forward, the trigger dates | 2 paragraphs; 4 or 5 dates with content of their own |
| Week | The scene: where the theme appears in practice | 1 paragraph; only days with something of their own |
| Day | One thing to notice and one question | 2 or 3 sentences: the event read through this chart, "repare se..." and a short question |

- **The day stops being advice and becomes observation.** "O dia favorece conversas" becomes something the person can check: "Com o Sol cruzando a sua Vênus, que rege a sua casa 4, repare se surge vontade de mexer em algo da casa ou de procurar alguém da família. O que, em casa, pede um cuidado novo?" This answers both "verifiable" and "self-knowledge".
- **Quiet days without a call:** a short template from the dictionary, using the Moon's house ("A Lua passa pela sua casa 6: um dia de ritmo, bom para observar a rotina"). This saves about a third of the day calls and stops the model from inventing on empty days.
- **Hedging only where it matters:** symbols are stated simply ("Saturno pede limites claros"), and uncertainty is marked only on outcomes ("talvez apareça como...").
- **Gold examples instead of a template:** 3 to 5 short examples per level, in each language, with different shapes, written by hand and **reviewed by a practicing astrologer**. Each example comes from a fictional chart, so the model learns the reasoning without copying a story.
- **Plain language:** at most one technical term per paragraph, always followed by what it means in the person's life. The chart's mechanics (rulerships, natal aspects) inform the text without becoming its argument.
- **Paragraphs on screen:** bodies are rendered with real paragraphs (`period-summary.tsx`, `reading.tsx`).
- **Planning only where it pays:** a short internal plan (thread, scene, question) in the same call, as a schema field that is not shown, for the year, transits and months. Days and weeks write directly, because their facts already arrive pre-selected.

### Block 5 · Rewrite and measure
- Bump `ENGINE_VERSION`. Stored readings go stale and are rewritten with the person's key. That is billed.
- Rewrite only the eval sample first. Compare with the baseline (metrics, swap test, blind review). Only then offer the full rewrite.

## Estimated cost per person per year
Today: about 2.2 million input tokens and 0.4 million output tokens for the full year (from the usage log of 2026-12-20).
- Days: the facts shrink (no slow transits, contacts already selected) and gain one thread line and a week summary. That is about the same size as today. Quiet days (about a third) no longer call the model.
- Months and weeks: they gain the bible summary (about 400 tokens) and the list of used images.
- Expected total: at or below today's cost, far from the experiment's 6×.

Each block is a PR measured against the eval. If a block makes the metrics worse, it does not merge. The order is in "Development and validation steps" below.

## Decisions (maintainer, 2026-12-22)
- **Gold examples and the meanings table:** the model drafts them; the maintainer reviews every entry before it reaches a prompt.
- **Quiet days:** no model call. A short text from the dictionary, built from the Moon's house.
- **Form of address:** added to the person form (feminine, masculine, neutral).
- **Eval budget:** about US$ 2 to 5 per round with the person's key, approved.
- **Graph RAG:** not now. The year's knowledge is small and structured, and the engine computes it exactly. The threads (Block 3) are the graph, stored in SQLite. Reconsider only if the app starts holding a lot of free text (a journal, for example), and start then with SQLite FTS5.
- **The first research** stays as history in [reading-quality.md](reading-quality.md).

## Development and validation steps
One PR at a time against `main`, each waiting for the maintainer's validation before the next starts. Every PR runs `npm run check`, `npm run build`, `npm run smoke` and the free eval metrics. Paid eval rounds use the approved budget.

### Targets (set against the baseline in step 1)
| Measure | Target |
|---|---|
| Ethics hits (word list, gendered words) | 0 |
| Swap test: reading matched to its own chart | 90% or more (baseline 80%) |
| Days containing "favorece" | under 20% (today 97%) |
| Distinct day openings (first 3 words) | 80% or more |
| 5-word sequences repeated across many days (in one of 36 or more, at least 3) | down by at least 70% |
| Rubric (specificity, verifiability, story, ethics, clarity) | 4 or more out of 5 on average, specificity and story included; none under 3 |
| Blind review by the maintainer | the new version preferred in most pairs |
| Cost of a full year per person | at or below today's |

### Step 1 · Eval and baseline (PR, no change to readings)
- Build (`src/lib/eval/`): the fixed sample, `npm run eval:free` (the free metrics over every stored reading, plus the list of the sample; their unit tests run in `check`), `npm run eval` (swap test and rubric with the key, a `*.eval.ts`, never in CI; `EVAL_SOURCE=write` writes the sample with the current code into a copy of the database first), and report pages in `mockups/eval/`.
- Validate: the baseline report with today's numbers. **Maintainer:** check that the metrics catch what bothers you in the readings.

**Baseline, 2026-12-22** (stored readings, judge `claude-sonnet-5-5`, 190k input and 46k output tokens):
| Measure | Baseline |
|---|---|
| Ethics hits, all 443 stored readings (word list / gendered) | 5 / 2 |
| Ethics concerns found by the judge in the sample | 9 (health advice, pressure and fear framing) |
| Swap test | 80% (days 71%) |
| Days containing "favorece" (all 365 / sample) | 97% / 100% |
| Distinct day openings (all 365 / sample) | 8% / 57% |
| 5-word sequences in 11 or more of the 365 days | 51 |
| Rubric (specificity, verifiability, story, ethics, clarity) | 2.5, 3.0, 2.3, 3.6, 3.3; average 2.9; lowest 1 |
| Rubric for days | 2.4, 2.6, 1.8, 4.0, 3.6 |

The swap test is easier than expected: hiding the terms leaves the house glosses ("casa 4 (lar e família)"), so a judge can match the life area even when the reading around it is generic. Its target moves to 90%, and the rubric's specificity and story scores become the main measures of a personal, connected reading.

### Step 2 · Ethics and form of address (PR)
- Build: the ethics section in both prompts, the ethics word check in `lib/voice` (one rewrite when it hits), the form-of-address field (migration 7, person form, dictionaries in en and pt-BR, backup format version 3 with version 2 still importing, the address in the facts).
- Validate: unit tests for the check and the migration; the sample's days and months rewritten (paid); ethics hits at 0. **Maintainer:** blind review of the sample.

### Step 3 · The engine reads the chart (PR, no LLM)
- Build: Block 2. Snapshot changes are expected and listed in the PR.
- Validate: tests per technique (rulerships, IC and Descendant, clusters, self-aspects, Mars, day ranking, quiet days). A readable **fact sheet** in `mockups/` for one day, one week and one month of the sample. **Maintainer:** check that each day's main event is the one an astrologer would pick.

### Step 4 · The meanings table (PR, content)
- Build: the model drafts the entries (planet in each house, ruler of each house in each house, planet pairs for aspects), in pt-BR and en, in `src/lib/astro/meanings/`. The engine attaches the entries each reading needs to its facts.
- Validate: a review page in `mockups/` grouped by planet. **Maintainer:** review and correct every entry; only reviewed entries are used.

### Step 5 · One story for the year (PR)
- Build: Block 3. Threads in the engine, the story bible stored with the year reading, the context passed down, the list of images already used. Writing order: the year before months, the month before its weeks, the week before its days. A missing parent is written first.
- Validate: the sample rewritten (paid). Swap test and story score against step 2. **Maintainer:** read the year, one month, one week and three days in sequence and judge whether they tell one story.

### Step 6 · Prompts, examples and quiet days (PR)
- Build: Block 4. The shared base plus one block per level; schemas per level; the model drafts 3 to 5 gold examples per level from fictional charts; quiet-day texts in the dictionaries; bodies rendered with paragraphs.
- Validate: **Maintainer:** review the examples before they enter the prompts. Then the full eval against all targets, and the screens at 375px and on desktop, in light and dark mode, in en and pt-BR.

### Step 7 · Rewrite (no PR, with the go-ahead)
- Bump `ENGINE_VERSION`. Rewrite the sample first and compare with the baseline. With the maintainer's go-ahead, rewrite the person's full year (billed with the person's key).

## Sources
- NCGR code of ethics, summarized: [Beliefnet, astrological musings](https://www.beliefnet.com/columnists/astrologicalmusings/?p=1006), [ncgrastrology.org](https://ncgrastrology.org/?p=1445)
- ISAR ethics and prediction: [The Astrology Podcast, ep. 161 transcript, ISAR panel 2018](https://theastrologypodcast.com/transcripts/tap-ep-161-transcript-is-prediction-killing-astrology-isar-panel-at-uac-2018/)
- Choice-centered astrology: [Steven Forrest (Wikipedia)](https://en.wikipedia.org/wiki/Steven_Forrest_(astrologer)), [Omega interview](https://eomega.org/articles/sorting-out-souls-signal-static)
- Fast planets as triggers, weight by speed: [Astro.com FAQ on transits](https://www.astro.com/cgi/xa.cgi/faq/fq_fh_transits_e.htm), [Kerykeion, reading daily transits](https://kerykeion.net/content/learn-astrology/guide-reading-daily-transits)
- Medical astrology boundaries: [Jagannath Hora, disclaimers](https://jagannathhora.com/?p=440)
- Barnum effect: [Wikipedia](https://www.Wikipedia.org/wiki/Forer_effect), [PubMed 18649494](https://pubmed.ncbi.nlm.nih.gov/18649494/)
- Repetition across independent generations and planning: [PlanSearch](https://arxiv.org/html/2409.03733v2), [LLM-generated ideas and diversity](https://arxiv.org/pdf/2607.27553)
