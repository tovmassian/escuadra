// Sorting text in a language. Lint refuses `localeCompare`: on Android, Hermes
// builds a new collator for every `localeCompare(b, locale)` call, and sorting the
// exam's 183 nationalities that way held a tap for half a second to seconds on a
// mid-range phone (2026-12-08). One `Intl.Collator` per language and options, made
// on first use, orders the same way.

const collators = new Map<string, Intl.Collator>();

/** A comparator for `sort` in `locale`, as `a.localeCompare(b, locale, options)`. */
export function compareIn(
  locale: string,
  options?: Intl.CollatorOptions,
): (a: string, b: string) => number {
  const key = `${locale} ${JSON.stringify(options ?? {})}`;
  let collator = collators.get(key);
  if (collator === undefined) {
    collator = new Intl.Collator(locale, options);
    collators.set(key, collator);
  }
  const made = collator;
  return (a, b) => made.compare(a, b);
}
