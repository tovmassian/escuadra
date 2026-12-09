// Pure difficulty-ladder model. Kept out of the screen so the unlock rules
// are unit-testable — the project's Vitest setup has no RN renderer, so this
// file must never import from `components/`.
import type { Messages } from '@/i18n/en';
import { A_LA_ESCUADRA } from '@/i18n/names';
import { isOutdated, type BestScore } from '@/lib/bestScore';
import { clockParts, clockText } from '@/lib/duration';
import { leagueName } from '@/lib/pickerView';
import { examStamp, stampWord, type Stamp } from '@/lib/resultsView';
import type { Level } from '@/lib/questionEngine';
import { ROUND_LENGTH, passMark, scoreKey } from '@/lib/scoring';
import type { League, Squad } from '@/types/squad';

const LEVELS: Level[] = [1, 2, 3];

/** The lowest score that passes a round: 8 of 10 at `PASS_RATIO` 0.8. */
const PASS_MARK = passMark(ROUND_LENGTH);

/** `cleared`: passed, at the same bar as the results screen's verdict.
 *  `unlocked`: open to play, perhaps already played below the bar. */
export type DifficultyStatus = 'cleared' | 'unlocked' | 'locked';

export interface LadderRow {
  level: Level;
  status: DifficultyStatus;
  /** The best recorded score. Never on a locked rung. `outdated`: set before
   *  the squad was last updated (#180), so drawn grey. `ms`: the round's time,
   *  absent on a best from before 2.1.0. */
  best?: { correct: number; total: number; outdated: boolean; ms?: number };
}

/** Each level opens only once the one before it is open and cleared. An
 *  outdated score still counts, so a squad update alone locks nothing; a round
 *  on the updated squad replaces it (`nextBest`), and a lower score then locks
 *  the levels above again, as intended (owner, 2026-10-30). `lastUpdated` is
 *  the squad's current date. */
export function ladderRows(
  squadId: string,
  bestScores: Record<string, BestScore>,
  lastUpdated: string,
): LadderRow[] {
  let open = true;
  return LEVELS.map((level): LadderRow => {
    if (!open) {
      return { level, status: 'locked' };
    }
    const best = bestScores[scoreKey(squadId, level)];
    if (best === undefined) {
      open = false;
      return { level, status: 'unlocked' };
    }
    const cleared = best.score >= PASS_MARK;
    open = cleared;
    return {
      level,
      status: cleared ? 'cleared' : 'unlocked',
      best: {
        correct: best.score,
        total: ROUND_LENGTH,
        outdated: isOutdated(best, lastUpdated),
        ...(best.ms === undefined ? {} : { ms: best.ms }),
      },
    };
  });
}

/** Whether any shown score is outdated: Difficulty then says why some are grey. */
export function hasOutdated(rows: LadderRow[]): boolean {
  return rows.some((r) => r.best?.outdated === true);
}

/** The rung the ladder expands into a Play card: the first level still to
 *  clear (a retry, if it's been played), else the last level (a replay),
 *  else level 1. */
export function focusedLevel(rows: LadderRow[]): Level {
  const next = rows.find((r) => r.status === 'unlocked');
  if (next) return next.level;
  const open = rows.filter((r) => r.status !== 'locked');
  return open[open.length - 1]?.level ?? 1;
}

/** What clears a locked level's gate, so the padlock is not left to imply it. */
export function unlockHint(level: Level, messages: Messages): string {
  return messages.ladder.unlockHint(`${PASS_MARK}/${ROUND_LENGTH}`, level - 1);
}

/** The hero's mono line: "National team · 2026 · 26 players", or the club's
 *  league in place of "National team". Capitals come from the style. */
export function heroLine(
  squad: Pick<Squad, 'kind' | 'season' | 'members'>,
  league: League | undefined,
  messages: Messages,
): string {
  const lead =
    squad.kind === 'nation' ? messages.ladder.nationalTeam : league ? leagueName(league) : null;
  return [lead, squad.season, messages.study.players(squad.members.length)]
    .filter((part): part is string => part !== null)
    .join(' · ');
}

/** What a level asks. Level 3's last part is the club for a nation squad and
 *  the nationality for a club squad. */
export function levelDescription(level: Level, kind: Squad['kind'], messages: Messages): string {
  if (level === 3) {
    const l3 = messages.ladder.levels[3];
    return kind === 'club' ? l3.descriptionClub : l3.descriptionNation;
  }
  return level === 1
    ? messages.ladder.levels[1].description
    : messages.ladder.levels[2].description;
}

/** A compact rung is always cleared or locked; a cleared one is tagged
 *  a la escuadra at full marks. */
export type RungTag = 'escuadra' | 'cleared';
export function rungTag(best: { correct: number; total: number }): RungTag {
  return best.correct === best.total ? 'escuadra' : 'cleared';
}

/** A current full-marks best. The focused card is one only when every level is
 *  cleared and the last is a la escuadra, so it marks the squad done: Difficulty
 *  draws it green, and Home's Continue says so (#181). An outdated 10/10 is not. */
export function isEscuadra(row: LadderRow): boolean {
  return row.best !== undefined && !row.best.outdated && rungTag(row.best) === 'escuadra';
}

type Line = { text: string; spoken: string };

/** A line with a best's time after it, when the best has one. */
function withTime(line: Line, ms: number | undefined, messages: Messages): Line {
  if (ms === undefined) return line;
  return {
    text: `${line.text} · ${clockText(ms)}`,
    spoken: `${line.spoken}, ${messages.common.timeSpoken(clockParts(ms))}`,
  };
}

/** The focused card's status line, as shown and as spoken. */
export function statusLine(row: LadderRow, messages: Messages): Line {
  if (!row.best) return { text: messages.ladder.notPlayed, spoken: messages.ladder.notPlayed };
  const { correct, total, outdated, ms } = row.best;
  if (isEscuadra(row)) {
    // "a la escuadra" is never translated, so only the score joins it here.
    return withTime(
      {
        text: `${A_LA_ESCUADRA} · ${correct}/${total}`,
        spoken: `${messages.ladder.yourBestSpoken(correct, total)}, ${A_LA_ESCUADRA}`,
      },
      ms,
      messages,
    );
  }
  if (outdated) {
    return withTime(
      {
        text: messages.ladder.bestOutdated(correct, total),
        spoken: messages.ladder.bestOutdatedSpoken(correct, total),
      },
      ms,
      messages,
    );
  }
  return withTime(
    {
      text: messages.ladder.yourBest(correct, total),
      spoken: messages.ladder.yourBestSpoken(correct, total),
    },
    ms,
    messages,
  );
}

export function playLevelLabel(level: Level, messages: Messages): string {
  return messages.ladder.playLevel(level);
}

/** What a screen reader announces for a compact rung, whose status is
 *  otherwise carried only by its badge and pill. */
export function rungAccessibilityLabel(row: LadderRow, title: string, messages: Messages): string {
  if (row.status === 'locked') {
    return messages.ladder.rungLocked(title, PASS_MARK, ROUND_LENGTH, row.level - 1);
  }
  if (!row.best) return title;
  const { correct, total, ms } = row.best;
  const label = (spoken: string) => withTime({ text: '', spoken }, ms, messages).spoken;
  if (row.best.outdated) return label(messages.ladder.rungOutdated(title, correct, total));
  if (row.status === 'cleared') {
    return label(
      rungTag(row.best) === 'escuadra'
        ? messages.ladder.rungEscuadra(title, correct, total)
        : messages.ladder.rungCleared(title, correct, total),
    );
  }
  return label(messages.ladder.rungBest(title, correct, total));
}

/** Difficulty's Exam mode row (spec 2026-12-07 §1, §10 proposals 8 and 12). */
export interface ExamRow {
  /** `stamp`: the one the best's exam earned, which the row hangs over it. */
  best?: { correct: number; total: number; outdated: boolean; ms?: number; stamp: Stamp };
  /** A current best of every player asked: the row turns green. */
  escuadra: boolean;
}

export function examRow(
  squadId: string,
  bestScores: Record<string, BestScore>,
  lastUpdated: string,
): ExamRow {
  const best = bestScores[scoreKey(squadId, 'exam')];
  if (best === undefined) return { escuadra: false };
  const total = best.total ?? best.score;
  const outdated = isOutdated(best, lastUpdated);
  return {
    best: {
      correct: best.score,
      total,
      outdated,
      ...(best.ms === undefined ? {} : { ms: best.ms }),
      stamp: examStamp(best.score, total),
    },
    escuadra: !outdated && best.score === total,
  };
}

/** The row's status: "23/27 · 4:12", "a la escuadra · 27/27 · 3:20" or
 *  "Not taken yet". Capitals come from the style; an outdated best adds the
 *  screen's OUTDATED mark. */
export function examStatus(row: ExamRow, messages: Messages): Line {
  if (row.best === undefined) {
    return { text: messages.examMode.notTaken, spoken: messages.examMode.notTaken };
  }
  const { correct, total, outdated, ms, stamp } = row.best;
  // The stamp's word, as Results' score speaks it (`scoreLabel`).
  const word = stampWord(stamp, messages);
  const score = `${correct}/${total}`;
  if (row.escuadra) {
    return withTime(
      {
        text: `${A_LA_ESCUADRA} · ${score}`,
        spoken: `${messages.ladder.yourBestSpoken(correct, total)}, ${A_LA_ESCUADRA}, ${word}`,
      },
      ms,
      messages,
    );
  }
  const spoken = outdated
    ? messages.ladder.bestOutdatedSpoken(correct, total)
    : messages.ladder.yourBestSpoken(correct, total);
  return withTime({ text: score, spoken: `${spoken}, ${word}` }, ms, messages);
}

/** The line under "The ladder" when a score is outdated (#180). */
export function squadUpdatedLine(lastUpdated: string, messages: Messages): string {
  return messages.ladder.squadUpdated(formatLastUpdated(lastUpdated, messages));
}

/** Formats a squad's `lastUpdated` (`YYYY-MM-DD`) for the difficulty
 *  screen's staleness footnote: "21 Aug 2026" in English. */
export function formatLastUpdated(isoDate: string, messages: Messages): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  return messages.formats.date({ day: day ?? 1, month: month ?? 1, year: year ?? 0 });
}
