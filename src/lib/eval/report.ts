import type { ReadingKind } from "@/lib/readings/kinds";
import { CRITERIA, type Rubric } from "./judge";
import type { KindMetrics } from "./metrics";

/*
 * The eval's results and the HTML page that shows them. Pages are written to mockups/eval/, which git
 * ignores: they quote the person's readings.
 */

export type Swap = { correct: boolean; confidence: number; reason: string };
export type ItemResult = { kind: ReadingKind; ref: string; why: string; text?: string; swap: Swap[]; rubric?: Rubric };
export type Usage = { inputTokens: number; outputTokens: number };
export type FreeMetrics = Partial<Record<ReadingKind, KindMetrics>>;

export type EvalRun = {
  label: string;
  createdAt: string;
  year: number;
  locale: string;
  /** Where the readings came from: the stored ones, or written by this round into a copy of the database. */
  source: "stored" | "write";
  writerModel?: string;
  judgeModel: string;
  usage: { writer: Usage; judge: Usage };
  items: ItemResult[];
  free: FreeMetrics;
};

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

/** The numbers the plan's targets are set on. */
export function summarize(run: EvalRun) {
  const judged = run.items.filter((i) => i.text);
  const swaps = judged.flatMap((i) => i.swap);
  const rubricAvg = Object.fromEntries(CRITERIA.map((c) => [c, mean(judged.flatMap((i) => (i.rubric ? [i.rubric[c].score] : [])))])) as Record<
    (typeof CRITERIA)[number],
    number
  >;
  const day = run.free.day;
  return {
    readings: judged.length,
    missing: run.items.length - judged.length,
    swapAccuracy: mean(swaps.map((s) => (s.correct ? 1 : 0))),
    rubricAvg,
    rubricMean: mean(Object.values(rubricAvg)),
    rubricLowest: Math.min(...judged.flatMap((i) => (i.rubric ? CRITERIA.map((c) => i.rubric![c].score) : []))),
    ethicsWords: Object.values(run.free).reduce((n, m) => n + (m?.ethics.length ?? 0) + (m?.gendered.length ?? 0), 0),
    ethicsJudge: judged.reduce((n, i) => n + (i.rubric?.ethicsConcerns.length ?? 0), 0),
    dayFavors: day ? (day.wordShare.favorece ?? day.wordShare.favors ?? NaN) : NaN,
    dayOpenings: day?.distinctOpenings ?? NaN,
    dayRepeated: day?.repeated.count ?? NaN,
  };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const pct = (x: number) => (Number.isNaN(x) ? "–" : `${Math.round(x * 100)}%`);
const num = (x: number, digits = 1) => (Number.isNaN(x) ? "–" : x.toFixed(digits));

const STYLE = `
:root { color-scheme: light dark; --bg:#faf7f2; --ink:#2b2533; --muted:#6d6478; --line:#e3dccf; --ok:#2f7a4f; --bad:#a83a3a; --card:#fff; }
@media (prefers-color-scheme: dark) { :root { --bg:#16131c; --ink:#ece6f3; --muted:#a49bb2; --line:#352f40; --ok:#6fc596; --bad:#e58585; --card:#1e1a26; } }
body { background:var(--bg); color:var(--ink); font:15px/1.55 system-ui, sans-serif; max-width:1100px; margin:2rem auto; padding:0 1rem; }
h1 { font-weight:600; } h2 { margin-top:2.5rem; border-bottom:1px solid var(--line); padding-bottom:.3rem; }
table { border-collapse:collapse; width:100%; margin:1rem 0; } th, td { text-align:left; padding:.35rem .6rem; border-bottom:1px solid var(--line); vertical-align:top; }
th { color:var(--muted); font-weight:500; } .ok { color:var(--ok); } .bad { color:var(--bad); } .muted { color:var(--muted); }
.card { background:var(--card); border:1px solid var(--line); border-radius:14px; padding:1rem 1.2rem; margin:1rem 0; }
.text { white-space:pre-wrap; } details { margin-top:.6rem; } summary { cursor:pointer; color:var(--muted); }
`;

const page = (title: string, body: string) =>
  `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><style>${STYLE}</style></head><body>${body}</body></html>`;

/** One table row per kind with the free metrics. */
function freeTable(free: FreeMetrics) {
  const rows = Object.entries(free).map(([kind, m]) => {
    const words = Object.entries(m!.wordShare)
      .map(([w, s]) => `${esc(w)} ${pct(s)}`)
      .join(", ");
    return `<tr><td>${kind}</td><td>${m!.count}</td><td>${m!.avgChars}</td><td>${pct(m!.distinctOpenings)}</td><td>${m!.repeated.count} <span class="muted">(in ${m!.repeated.threshold}+)</span></td><td>${num(m!.termsPer100Words)}</td><td>${m!.ethics.length}</td><td>${m!.gendered.length}</td><td class="muted">${words}</td></tr>`;
  });
  return `<table><tr><th>Kind</th><th>Readings</th><th>Avg chars</th><th>Distinct openings</th><th>Repeated 5-word sequences</th><th>Terms / 100 words</th><th>Ethics hits</th><th>Gendered</th><th>Watched words</th></tr>${rows.join("")}</table>`;
}

function freeDetails(free: FreeMetrics) {
  return Object.entries(free)
    .map(([kind, m]) => {
      const grams = m!.repeated.top.map((g) => `<li>${esc(g.gram)} <span class="muted">· ${g.readings}</span></li>`).join("");
      const flags = [
        ...m!.ethics.map((e) => `<li>${esc(e.ref)}: ${esc(e.issues.join(", "))}</li>`),
        ...m!.gendered.map((g) => `<li>${esc(g.ref)}: “${esc(g.words.join("”, “"))}”</li>`),
      ].join("");
      return `<details><summary>${kind}: most repeated sequences${flags ? ", ethics and gender hits" : ""}</summary><ul>${grams}</ul>${flags ? `<ul>${flags}</ul>` : ""}</details>`;
    })
    .join("");
}

/** The free metrics of every stored reading of a plan. */
export function renderFree(title: string, free: FreeMetrics) {
  return page(title, `<h1>${esc(title)}</h1>${freeTable(free)}${freeDetails(free)}`);
}

type Target = { label: string; value: (s: ReturnType<typeof summarize>) => number; show: (x: number) => string; pass: (x: number) => boolean; goal: string };

const TARGETS: Target[] = [
  { label: "Ethics hits (word list and gender)", value: (s) => s.ethicsWords, show: (x) => num(x, 0), pass: (x) => x === 0, goal: "0" },
  { label: "Ethics concerns found by the judge", value: (s) => s.ethicsJudge, show: (x) => num(x, 0), pass: (x) => x === 0, goal: "0" },
  { label: "Swap test: matched to its own chart", value: (s) => s.swapAccuracy, show: pct, pass: (x) => x >= 0.9, goal: "90%+" },
  { label: "Days containing “favorece”", value: (s) => s.dayFavors, show: pct, pass: (x) => x < 0.2, goal: "under 20%" },
  { label: "Distinct day openings", value: (s) => s.dayOpenings, show: pct, pass: (x) => x >= 0.8, goal: "80%+" },
  { label: "Repeated 5-word sequences across days", value: (s) => s.dayRepeated, show: (x) => num(x, 0), pass: () => true, goal: "−70% vs baseline" },
  { label: "Rubric average", value: (s) => s.rubricMean, show: (x) => num(x), pass: (x) => x >= 4, goal: "4+" },
  { label: "Lowest rubric score", value: (s) => s.rubricLowest, show: (x) => num(x, 0), pass: (x) => x >= 3, goal: "3+" },
];

/** The page of one eval round, next to the baseline when there is one. */
export function renderRun(run: EvalRun, baseline?: EvalRun) {
  const s = summarize(run);
  const b = baseline && summarize(baseline);
  const targets = TARGETS.map((t) => {
    const v = t.value(s);
    return `<tr><td>${t.label}</td><td class="${t.pass(v) ? "ok" : "bad"}">${t.show(v)}</td>${b ? `<td class="muted">${t.show(t.value(b))}</td>` : ""}<td class="muted">${t.goal}</td></tr>`;
  }).join("");

  const kinds = [...new Set(run.items.map((i) => i.kind))];
  const byKind = kinds
    .map((kind) => {
      const of = run.items.filter((i) => i.kind === kind && i.text);
      const swaps = of.flatMap((i) => i.swap);
      const cells = CRITERIA.map((c) => `<td>${num(mean(of.flatMap((i) => (i.rubric ? [i.rubric[c].score] : []))))}</td>`).join("");
      return `<tr><td>${kind}</td><td>${of.length}</td><td>${pct(mean(swaps.map((x) => (x.correct ? 1 : 0))))}</td>${cells}</tr>`;
    })
    .join("");

  const cards = run.items
    .map((i) => {
      if (!i.text) return `<div class="card"><strong>${i.kind} · ${esc(i.ref)}</strong> <span class="muted">· ${esc(i.why)} · no reading stored</span></div>`;
      const rubric = i.rubric
        ? `<table>${CRITERIA.map((c) => `<tr><td>${c}</td><td>${i.rubric![c].score}</td><td class="muted">${esc(i.rubric![c].reason)}</td></tr>`).join("")}</table>`
        : "";
      const concerns = i.rubric?.ethicsConcerns.length ? `<p class="bad">Ethics: ${i.rubric.ethicsConcerns.map(esc).join(" · ")}</p>` : "";
      const swap = i.swap
        .map((x) => `<li class="${x.correct ? "ok" : "bad"}">${x.correct ? "matched" : "missed"} (${num(x.confidence, 2)}) <span class="muted">${esc(x.reason)}</span></li>`)
        .join("");
      return `<div class="card"><strong>${i.kind} · ${esc(i.ref)}</strong> <span class="muted">· ${esc(i.why)}</span><p class="text">${esc(i.text)}</p>${concerns}<details><summary>Judge</summary>${rubric}<ul>${swap}</ul></details></div>`;
    })
    .join("");

  const tokens = (u: Usage) => `${u.inputTokens.toLocaleString("en")} in / ${u.outputTokens.toLocaleString("en")} out`;
  const head = `<h1>Reading eval · ${esc(run.label)}</h1><p class="muted">${esc(run.createdAt)} · ${run.year} · ${esc(run.locale)} · readings: ${run.source === "stored" ? "stored" : `written now by ${esc(run.writerModel ?? "")}`} · judge: ${esc(run.judgeModel)}<br>Tokens: writer ${tokens(run.usage.writer)} · judge ${tokens(run.usage.judge)}${s.missing ? ` · <span class="bad">${s.missing} readings missing</span>` : ""}</p>`;

  return page(
    `Reading eval · ${run.label}`,
    `${head}<h2>Targets</h2><table><tr><th>Measure</th><th>This round</th>${b ? "<th>Baseline</th>" : ""}<th>Target</th></tr>${targets}</table>
    <h2>By kind</h2><table><tr><th>Kind</th><th>Readings</th><th>Swap test</th>${CRITERIA.map((c) => `<th>${c}</th>`).join("")}</tr>${byKind}</table>
    <h2>Free metrics of the sample</h2>${freeTable(run.free)}${freeDetails(run.free)}
    <h2>Readings</h2>${cards}`,
  );
}
