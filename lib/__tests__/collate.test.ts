import { compareIn } from '@/lib/collate';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('compareIn', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('orders as localeCompare does in that language', () => {
    const names = ['Österreich', 'Oman', 'Zypern', 'Ägypten', 'Albanien', 'Elfenbeinküste'];
    for (const language of ['de', 'es', 'fr', 'it', 'en']) {
      // The reference the helper replaces (lint refuses it in the app, not in tests).
      const expected = [...names].sort((a, b) => a.localeCompare(b, language));
      expect([...names].sort(compareIn(language))).toEqual(expected);
    }
  });

  it('passes its options on, as the Licences page asks', () => {
    expect(compareIn('en', { sensitivity: 'base' })('expo', 'Expo')).toBe(0);
    expect(compareIn('en')('expo', 'Expo')).not.toBe(0);
  });

  // On Android, Hermes builds a new collator for every `localeCompare(…, locale)`
  // call: sorting the exam's 183 nationalities that way took half a second to
  // seconds on a mid-range phone (2026-12-08).
  it('makes one collator per language, however many comparisons', () => {
    const made = vi.spyOn(Intl, 'Collator');
    const names = Array.from({ length: 200 }, (_, i) => `Name ${(i * 7919) % 200}`);
    names.sort(compareIn('pt'));
    names.sort(compareIn('pt'));
    expect(made).toHaveBeenCalledTimes(1);
  });
});
