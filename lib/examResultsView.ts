// The exam's Results, pure (spec 2026-12-07 §1, The reveal; canvas proposal 7):
// the players in two groups, a missed card's rows, a right row's line. No
// React, so Vitest runs it.
import type { Messages } from '@/i18n/en';
import { A_LA_ESCUADRA_TITLE } from '@/i18n/names';
import type { SupportedLanguage } from '@/i18n/resolveLanguage';
import type { QuestionPart } from '@/lib/questionEngine';
import type { ResultTier } from '@/lib/resultsView';
import { isPosition, optionText, PART_SLOT, positionLabel, type SlotKey } from '@/lib/roundView';
import { passMark } from '@/lib/scoring';
import type { QuestionResult } from '@/stores/session';

/** The misses first, then the right players, each by shirt number. */
export function examGroups(results: readonly QuestionResult[]): {
  missed: QuestionResult[];
  right: QuestionResult[];
} {
  const byNumber = (a: QuestionResult, b: QuestionResult) =>
    a.question.memberNo - b.question.memberNo;
  return {
    missed: results.filter((r) => r.correct !== true).sort(byNumber),
    right: results.filter((r) => r.correct === true).sort(byNumber),
  };
}

export type ExamPartState = 'right' | 'wrong' | 'dontKnow' | 'notAsked';

export interface ExamPartRow {
  key: SlotKey;
  state: ExamPartState;
  /** The right answer as shown, a position by its code. Empty on a missed
   *  name: the card's title is the name. */
  value: string;
  /** After the value: "you: …" on a wrong part, "Don't know" where it was pressed. */
  note: string | null;
  spoken: string;
}

/** A spoken option: a position by its word, since a screen reader spells a code out (#187). */
function spokenOption(
  part: QuestionPart,
  index: number,
  language: SupportedLanguage,
  messages: Messages,
): string {
  const value = part.options[index];
  return part.kind === 'position' && value !== undefined && isPosition(value)
    ? positionLabel(value, messages)
    : optionText(part, index, language, messages);
}

/** A missed card's rows, one per part. */
export function examPartRows(
  result: QuestionResult,
  language: SupportedLanguage,
  messages: Messages,
): ExamPartRow[] {
  const { partSpoken } = messages.exam;
  return result.question.parts.map((part, i): ExamPartRow => {
    const key = PART_SLOT[part.kind];
    const slot = messages.slots[key];
    const right = optionText(part, part.correctIndex, language, messages);
    const rightSaid = spokenOption(part, part.correctIndex, language, messages);
    const titled = part.kind === 'name';
    const dontKnowAt = result.dontKnowAt;
    const answered = result.parts[i];
    if (dontKnowAt === i) {
      return {
        key,
        state: 'dontKnow',
        value: titled ? '' : right,
        note: messages.exam.dontKnow,
        spoken: partSpoken.dontKnow(slot, rightSaid),
      };
    }
    if ((dontKnowAt !== undefined && i > dontKnowAt) || !answered) {
      return {
        key,
        state: 'notAsked',
        value: right,
        note: null,
        spoken: partSpoken.notAsked(slot, rightSaid),
      };
    }
    if (!answered.correct) {
      return {
        key,
        state: 'wrong',
        value: titled ? '' : right,
        note: messages.exam.you(optionText(part, answered.pickedIndex, language, messages)),
        spoken: partSpoken.wrong(
          slot,
          rightSaid,
          spokenOption(part, answered.pickedIndex, language, messages),
        ),
      };
    }
    return {
      key,
      state: 'right',
      value: right,
      note: null,
      spoken: partSpoken.right(slot, rightSaid),
    };
  });
}

/** A right row's line under the name: "MF · Barcelona". */
export function examRightLine(
  result: QuestionResult,
  language: SupportedLanguage,
  messages: Messages,
): { text: string; spoken: string } {
  const rest = result.question.parts.filter((part) => part.kind !== 'name');
  return {
    text: rest.map((p) => optionText(p, p.correctIndex, language, messages)).join(' · '),
    spoken: rest.map((p) => spokenOption(p, p.correctIndex, language, messages)).join(', '),
  };
}

/** The exam's title and the line under it (spec 2026-12-07 §1, The reveal): a la
 *  escuadra with its verdict; "Exam passed" alone; or the fail title with the score
 *  that passes, spoken in words, since a screen reader can read "19/23" as a date. */
export function examResultCopy(
  {
    tier,
    total,
    teamName,
    season,
  }: { tier: ResultTier; total: number; teamName: string; season: string },
  messages: Messages,
): { title: string; verdict: { text: string; spoken?: string } | null } {
  if (tier === 'excellent') {
    return {
      title: A_LA_ESCUADRA_TITLE,
      verdict: { text: messages.exam.flawlessVerdict(teamName, season, total) },
    };
  }
  if (tier === 'passed') return { title: messages.exam.passedTitle, verdict: null };
  const mark = passMark(total);
  return {
    title: messages.results.failTitle,
    verdict: {
      text: messages.exam.toPass(`${mark}/${total}`),
      spoken: messages.exam.toPass(messages.results.targetSpoken(mark, total)),
    },
  };
}
