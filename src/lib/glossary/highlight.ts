import { TERMS, type GlossaryText, type TermId } from "./terms";

/*
 * Finding glossary terms in a reading. One pattern per language holds every form of every term, longest
 * first, so "regente do ano" wins over "regente" and "casa 10" over "casa 1". Letters and digits around a
 * match rule it out, so "casa 7" is never found inside "casa 70" and "orbe" never inside a longer word.
 */

export type Piece = string | { term: TermId; text: string };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Builds the finder for one language's glossary. */
export function termFinder(text: GlossaryText) {
  const owner = new Map<string, TermId>();
  for (const id of Object.keys(TERMS) as TermId[]) for (const form of text.terms[id].forms) owner.set(form.toLowerCase(), id);
  const forms = [...owner.keys()].sort((a, b) => b.length - a.length);
  const pattern = forms.length ? new RegExp(`(?<![\\p{L}\\p{N}])(?:${forms.map(escape).join("|")})(?![\\p{L}\\p{N}])`, "giu") : null;

  /**
   * Splits `input` into plain text and terms. A term is marked only the first time it appears in the input,
   * like a highlighter that marks a word once per passage.
   */
  return (input: string): Piece[] => {
    if (!pattern) return [input];
    const pieces: Piece[] = [];
    const seen = new Set<TermId>();
    let last = 0;
    for (const match of input.matchAll(pattern)) {
      const term = owner.get(match[0].toLowerCase())!;
      if (seen.has(term)) continue;
      seen.add(term);
      if (match.index > last) pieces.push(input.slice(last, match.index));
      pieces.push({ term, text: match[0] });
      last = match.index + match[0].length;
    }
    if (last < input.length) pieces.push(input.slice(last));
    return pieces;
  };
}
