// Pure results-screen model. Kept out of the screen so invariant 10's rules
// are unit-testable.

import { A_LA_ESCUADRA_TITLE } from '@/i18n/names';
import type { Messages } from '@/i18n/en';
import type { SupportedLanguage } from '@/i18n/resolveLanguage';
import { isOutdated, nextBest, type BestScore, type RoundRecord } from '@/lib/bestScore';
import { isPosition, optionText, positionLabel } from '@/lib/roundView';
import type { QuestionPart, RoundLevel } from '@/lib/questionEngine';
import { PASS_RATIO, ROUND_LENGTH, passMark } from '@/lib/scoring';
import type { QuestionResult } from '@/stores/session';

/**
 * A la escuadra — the flawless round the product is named for.
 *
 * A round with nothing attempted is not flawless: 0/0 is vacuously perfect
 * and must not trigger the celebration.
 */
export function isFlawless(correct: number, attempted: number): boolean {
  return attempted > 0 && correct === attempted;
}

/**
 * The results screen's success mark renders in one of two tones once the
 * round is passed: `passed` (ball green, frame accent) below a flawless
 * score, `excellent` (both green) at a flawless one. Below `PASS_RATIO`
 * there is no success mark at all.
 *
 * Deliberately reuses `PASS_RATIO` rather than a second range constant —
 * moving the pass bar (e.g. to 5/10) moves this split with it, so the
 * pass/fail verdict, the picker's "cleared" badge, and this tier can never
 * drift out of sync with each other.
 */
export type ResultTier = 'fail' | 'passed' | 'excellent';

export function resultTier(correct: number, attempted: number): ResultTier {
  if (isFlawless(correct, attempted)) return 'excellent';
  if (attempted > 0 && correct / attempted >= PASS_RATIO) return 'passed';
  return 'fail';
}

/** The exam's stamp beside its score (spec 2026-12-07 §1, The stamp): its tier,
 *  with a fail read as Failed. A level is never stamped; it keeps its corner. */
export type Stamp = 'failed' | 'passed' | 'excellent';

export function resultStamp(level: RoundLevel, tier: ResultTier): Stamp | null {
  if (level !== 'exam') return null;
  return tierStamp(tier);
}

const tierStamp = (tier: ResultTier): Stamp => (tier === 'fail' ? 'failed' : tier);

/** The stamp an exam's score earns: the one its Results showed, and the one
 *  Difficulty's Exam mode row shows over that exam as the squad's best. */
export function examStamp(correct: number, total: number): Stamp {
  return tierStamp(resultTier(correct, total));
}

export function stampWord(stamp: Stamp, messages: Messages): string {
  const { exam } = messages;
  if (stamp === 'failed') return exam.stampFailed;
  return stamp === 'passed' ? exam.stampPassed : exam.stampExcellent;
}

/**
 * The stamp's word as the stamp sets it, never broken inside a word (spec
 * 2026-12-07 §1, The stamp): its words packed into lines of at most `maxLetters`
 * letters, a line per word that would not fit beside the last ("Nicht /
 * bestanden"). `fit` scales the stamp's type so a longer single word
 * ("Sobresaliente") sets as wide as `maxLetters` letters instead of breaking,
 * the same on web and native. Letters are counted in capitals, as the stamp
 * draws them.
 */
export function stampText(word: string, maxLetters: number): { text: string; fit: number } {
  const letters = (s: string) => [...s.toUpperCase()].length;
  const lines: string[] = [];
  for (const w of word.trim().split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && letters(`${last} ${w}`) <= maxLetters) {
      lines[lines.length - 1] = `${last} ${w}`;
    } else {
      lines.push(w);
    }
  }
  const longest = Math.max(...lines.map(letters));
  return { text: lines.join('\n'), fit: Math.min(1, maxLetters / longest) };
}

/** The score's spoken label on Results: "18 of 23", then the stamp's word if any. */
export function scoreLabel(
  correct: number,
  attempted: number,
  stamp: Stamp | null,
  messages: Messages,
): string {
  const score = messages.common.scoreSpoken(correct, attempted);
  return stamp === null ? score : `${score}, ${stampWord(stamp, messages)}`;
}

export type PrimaryAction = 'nextLevel' | 'retry' | 'chooseTeam';

export interface ResultActions {
  primary: PrimaryAction;
  secondary: 'study';
  /** Retry as an icon beside Study, whenever retry isn't the main button. */
  retryIcon: boolean;
}

/**
 * Invariant 10 (spec §3.2):
 * - A failed round's main button retries it.
 * - A pass plays the next level, or, at level 3, chooses a different team.
 * - Study this squad is always the second action.
 * - The screen's close button always chooses a different team.
 */
export function resultActions(passed: boolean, hasNextLevel: boolean): ResultActions {
  const primary: PrimaryAction = passed ? (hasNextLevel ? 'nextLevel' : 'chooseTeam') : 'retry';
  return { primary, secondary: 'study', retryIcon: primary !== 'retry' };
}

export interface ResultCopy {
  title: string;
  verdict: string;
  /** The verdict spoken, where it differs from the text. */
  verdictSpoken?: string;
}

/** The tier's title and one line of verdict (spec §3.1). */
export function resultCopy(
  {
    tier,
    level,
    hasNextLevel,
    teamName,
    season,
  }: {
    tier: ResultTier;
    level: number;
    /** As `resultActions` takes it: false on the last level. */
    hasNextLevel: boolean;
    teamName: string;
    season: string;
  },
  messages: Messages,
): ResultCopy {
  const { results } = messages;
  if (tier === 'excellent') {
    return {
      title: A_LA_ESCUADRA_TITLE,
      verdict: results.flawlessVerdict(teamName, season, level),
    };
  }
  if (tier === 'passed') {
    return { title: results.clearedTitle(level), verdict: results.clearedVerdict };
  }
  const mark = passMark(ROUND_LENGTH);
  const verdict = (target: string) =>
    hasNextLevel ? results.toUnlock(target, level + 1) : results.toClear(target, level);
  return {
    title: results.failTitle,
    verdict: verdict(`${mark}/${ROUND_LENGTH}`),
    verdictSpoken: verdict(results.targetSpoken(mark, ROUND_LENGTH)),
  };
}

/**
 * A missed card's line, naming the first wrong part (spec §3.1):
 * - the name: "You picked …";
 * - a later part: what was right first, then the real value and the pick.
 * Empty when no part is wrong.
 */
export function missedLine(
  result: QuestionResult,
  language: SupportedLanguage,
  messages: Messages,
): string {
  return missedText(result, messages, (part, index) => optionText(part, index, language, messages));
}

/** The missed card's line, spoken: a position by its word, since a screen
 *  reader spells a code out (#187). */
export function missedSpoken(
  result: QuestionResult,
  language: SupportedLanguage,
  messages: Messages,
): string {
  return missedText(result, messages, (part, index) => {
    const value = part.options[index];
    return part.kind === 'position' && value !== undefined && isPosition(value)
      ? positionLabel(value, messages)
      : optionText(part, index, language, messages);
  });
}

function missedText(
  result: QuestionResult,
  messages: Messages,
  text: (part: QuestionPart, index: number) => string,
): string {
  const { results } = messages;
  for (let i = 0; i < result.parts.length; i++) {
    const answered = result.parts[i];
    const part = result.question.parts[i];
    if (!answered || !part || answered.correct) continue;
    const picked = text(part, answered.pickedIndex);
    if (part.kind === 'name') return results.youPicked(picked);
    const right = text(part, part.correctIndex);
    const before = i === 1 ? results.nameRight : results.nameAndPositionRight;
    return `${before} · ${results.wrongPart[part.kind](right, picked)}`;
  }
  return '';
}

export interface TimeBoxModel {
  /** This round's time. */
  ms: number;
  /** This round beat a current best: TIME is tagged NEW BEST. */
  newBest: boolean;
  /** Beside TIME: YOUR BEST, or BEFORE with the best this round beat. */
  other: { kind: 'yourBest' | 'before'; score: number; total: number; ms?: number } | null;
}

/** Results' time box (spec 2026-12-07 §2 and §10 proposals 9 and 11). A first
 *  round, or one after the squad changed, is itself the best; a round that beats
 *  a current best is tagged and shows what it beat; any other shows the best. */
export function timeBox(
  prev: BestScore | undefined,
  round: RoundRecord,
  lastUpdated: string,
): TimeBoxModel {
  const of = (b: { score: number; ms?: number; total?: number }) => ({
    score: b.score,
    total: b.total ?? ROUND_LENGTH,
    ...(b.ms === undefined ? {} : { ms: b.ms }),
  });
  if (prev === undefined || isOutdated(prev, lastUpdated)) {
    return { ms: round.ms, newBest: false, other: { kind: 'yourBest', ...of(round) } };
  }
  if (nextBest(prev, round, lastUpdated) !== prev) {
    return { ms: round.ms, newBest: true, other: { kind: 'before', ...of(prev) } };
  }
  return { ms: round.ms, newBest: false, other: { kind: 'yourBest', ...of(prev) } };
}
