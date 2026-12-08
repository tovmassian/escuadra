// The exam's question screen, pure (spec 2026-12-07 §1 and §10 proposals 1–4):
// the options a part's list offers, in the order it offers them, and the chips
// on the banner. No React, so Vitest runs it.
import { nationalityName } from '@/i18n/displayNames';
import type { SupportedLanguage } from '@/i18n/resolveLanguage';
import { compareIn } from '@/lib/collate';
import type { Question, QuestionPart } from '@/lib/questionEngine';
import { PART_SLOT, type Slot } from '@/lib/roundView';
import { MIN_QUERY, fold, queryLength } from '@/lib/suggest';
import type { QuestionResult } from '@/stores/session';
import { durations } from '@/theme/tokens';

/** An option as the list shows it: `index` is its place in the part's options,
 *  which is what an answer picks. */
export interface ExamChoice {
  index: number;
  label: string;
}

/** Names and nationalities A–Z in the app's language, a nationality by its name
 *  in it; clubs in the pool's order, most players first (proposal 4). `suggest`
 *  keeps this order within its two groups. */
export function examChoices(part: QuestionPart, language: SupportedLanguage): ExamChoice[] {
  const choices = part.options.map((option, index) => ({
    index,
    label: part.kind === 'nationality' ? nationalityName(option, language) : option,
  }));
  const byLabel = compareIn(language);
  return part.kind === 'name' || part.kind === 'nationality'
    ? choices.sort((a, b) => byLabel(a.label, b.label))
    : choices;
}

/** The banner's chips: an answered part shows what was given, as plain text
 *  and never green or red (proposal 2); the part asked is `active`; the rest
 *  `pending`. A value stays English, as `slotStates` keeps it: `SlotChip`
 *  translates it and finds its flag. */
export function examSlots(question: Question, result: QuestionResult, partIndex: number): Slot[] {
  return question.parts.map((part, i): Slot => {
    const key = PART_SLOT[part.kind];
    const answered = result.parts[i];
    if (i < partIndex && answered) {
      return { key, state: 'given', value: part.options[answered.pickedIndex] ?? null };
    }
    return { key, state: i === partIndex ? 'active' : 'pending', value: null };
  });
}

/** Whether the character starts a word: a letter or a digit. */
const WORD_CHAR = /[\p{L}\p{N}]/u;

/**
 * A label cut where the typed query matches it, for the list to set the match
 * in bold as the board draws it: `[before, match, after]`. The match is the
 * query read as `suggest` reads it, a folded prefix from the start of a word,
 * so "jun" cuts "Vinícius Júnior" after "Vinícius " and the first word wins
 * over a later one. A label nothing matches comes back whole in `before`.
 */
export function matchSplit(label: string, query: string): [string, string, string] {
  const q = fold(query);
  if (queryLength(query) >= MIN_QUERY) {
    for (let start = 0; start < label.length; start++) {
      const previous = label[start - 1];
      if (!WORD_CHAR.test(label[start] ?? '')) continue;
      if (previous !== undefined && WORD_CHAR.test(previous)) continue;
      for (let end = start + 1; end <= label.length; end++) {
        const folded = fold(label.slice(start, end));
        if (folded === q) return [label.slice(0, start), label.slice(start, end), label.slice(end)];
        if (!q.startsWith(folded)) break;
      }
    }
  }
  return [label, '', ''];
}

/** A press this soon after the exam moved to its next part is a double tap on
 *  the answer before it: the suggestion's row sits over the next part's chips.
 *  `shownAt` is when the part appeared; both are in ms on one clock. */
export function pressIgnored(now: number, shownAt: number): boolean {
  return now - shownAt < durations.examPartGuard;
}
