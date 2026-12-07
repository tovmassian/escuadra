// Exam mode's suggestions (spec 2026-12-07 §1, Matching): which names, clubs or
// nationalities a typed query finds. Pure, so the folding and ranking are
// tested. Typing only finds an option; the answer is always an exact pick.

/** Letters that NFD does not decompose, mapped by hand. */
const LETTERS: Readonly<Record<string, string>> = {
  ø: 'o',
  æ: 'ae',
  œ: 'oe',
  ß: 'ss',
  ł: 'l',
  đ: 'd',
  ð: 'd',
  þ: 'th',
  ı: 'i',
};

/** Any run of characters that is not a letter or a digit separates words. */
const SEPARATORS = /[^\p{L}\p{N}]+/gu;

/** Fewer folded letters than this finds nothing: the list says "Type 2 letters". */
export const MIN_QUERY = 2;

/** The most options the list shows. */
export const SUGGEST_LIMIT = 5;

/**
 * Plain lower-case letters and digits, words one space apart: "Ødegaard" → "odegaard",
 * "Bodø/Glimt" → "bodo glimt". Every run of other characters (spaces, hyphens,
 * apostrophes, dots, slashes, brackets, ampersands, dashes) becomes one space.
 */
export function fold(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[øæœßłđðþı]/g, (c) => LETTERS[c] ?? c)
    .replace(SEPARATORS, ' ')
    .trim();
}

/** The folded letters and digits of a text, with the word breaks removed. */
function letterCount(folded: string): number {
  return folded.replace(/ /g, '').length;
}

/** How many letters a query has once folded, separators aside. */
export function queryLength(query: string): number {
  return letterCount(fold(query));
}

/**
 * The options a query finds, at most `limit`. An option matches when the folded
 * query is a prefix of its folded label from the start of one of its words:
 * "mbap" finds Kylian Mbappé, "vinicius j" Vinícius Júnior. Matches from the
 * label's first word come first, then the rest, each group in the options'
 * order: the caller orders the pool (Exam mode's `examChoices`).
 */
export function suggest<T>(
  query: string,
  options: readonly T[],
  labelOf: (option: T) => string,
  limit = SUGGEST_LIMIT,
): T[] {
  const q = fold(query);
  if (letterCount(q) < MIN_QUERY) return [];
  const first: T[] = [];
  const later: T[] = [];
  for (const option of options) {
    const label = fold(labelOf(option));
    if (label.startsWith(q)) {
      first.push(option);
      if (first.length >= limit) break;
      continue;
    }
    const words = label.split(' ');
    if (words.some((_, i) => i > 0 && words.slice(i).join(' ').startsWith(q))) later.push(option);
  }
  return [...first, ...later].slice(0, limit);
}
