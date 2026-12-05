import { MockLanguageModelV4 } from "ai/test";

/*
 * A language model for tests: it answers with prepared readings and records the prompts, so no test ever calls a
 * provider or spends money.
 */

/** A valid reading of each kind, written to pass the voice rules. */
export const SAMPLE = {
  transit: {
    summary: "Saturno faz quadratura com o seu Ascendente ao longo de 2027.",
    positives: ["Você tende a ganhar clareza sobre o que sustentar."],
    negatives: ["Cansaço e cobrança costumam aparecer."],
    attention: ["Em 1º de junho de 2027, evite decisões por impulso."],
    opportunities: ["Rotinas simples tendem a render nas passagens seguintes."],
  },
  summary: { theme: "Um ano de estrutura", body: "O ano pede constância.", focus: ["Revisar prioridades."], avoid: ["Assumir tudo de uma vez."] },
  period: { theme: "Recolhimento e revisão" },
  day: { summary: "Um dia para anotar intenções." },
};

/** A model that answers with each item of `answers` in turn (the last one repeats) and records the prompts. */
export function mockModel(...answers: unknown[]) {
  const prompts: string[] = [];
  const model = new MockLanguageModelV4({
    doGenerate: async (options) => {
      prompts.push(JSON.stringify(options.prompt));
      return {
        content: [{ type: "text", text: JSON.stringify(answers[Math.min(prompts.length - 1, answers.length - 1)]) }],
        finishReason: { unified: "stop", raw: undefined },
        usage: { inputTokens: { total: 100, noCache: 100, cacheRead: undefined, cacheWrite: undefined }, outputTokens: { total: 50, text: 50, reasoning: undefined } },
        warnings: [],
      };
    },
  });
  return { model, prompts };
}
