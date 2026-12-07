// Home's view model (#181): returning or first run, and Continue's text. Pure,
// so the screen stays layout and these rules stay testable.
import type { Messages } from '@/i18n/en';
import { A_LA_ESCUADRA } from '@/i18n/names';
import type { BestScore } from '@/lib/bestScore';
import { examRow, focusedLevel, isEscuadra, ladderRows } from '@/lib/ladderView';
import type { RoundLevel } from '@/lib/questionEngine';
import { ROUND_LENGTH } from '@/lib/scoring';
import { starredTeams } from '@/lib/starred';
import type { SquadManifestEntry } from '@/types/squad';

/** Continue: the last team played, at the rung its Difficulty focuses, which
 *  is where the button takes the player. */
export interface HomeContinue {
  squad: SquadManifestEntry;
  /** What was played last: the ladder, shown at the rung Difficulty focuses, or
   *  Exam mode (spec 2026-12-07 §1). Both open the team's screen. */
  mode: 'ladder' | 'exam';
  /** The nearest level still to clear, else the last: `focusedLevel`. */
  level: number;
  /** The ladder level's best, or the exam's. */
  best: { score: number; total: number; outdated: boolean } | undefined;
  /** The ladder: every level cleared and the last a current 10/10. The exam: a
   *  current best of every player asked. */
  escuadra: boolean;
}

export type HomeView =
  | { kind: 'loading' }
  | { kind: 'returning'; continue: HomeContinue; starred: SquadManifestEntry[] }
  | { kind: 'firstRun'; starred: SquadManifestEntry[] };

export function homeView(input: {
  hydrated: boolean;
  lastPlayed: { squadId: string; level: RoundLevel } | null;
  bestScores: Record<string, BestScore>;
  starred: readonly string[];
  squads: readonly SquadManifestEntry[];
}): HomeView {
  if (!input.hydrated) return { kind: 'loading' };
  const starred = starredTeams(input.starred, input.squads);
  const last = input.lastPlayed;
  // A last team that has left the data is first run again: there is nothing to continue.
  const squad = last === null ? undefined : input.squads.find((s) => s.id === last.squadId);
  if (last === null || squad === undefined) return { kind: 'firstRun', starred };
  // The level last played is not the point: Continue shows what Difficulty will
  // offer next, so a cleared level 1 points at level 2.
  const rows = ladderRows(squad.id, input.bestScores, squad.lastUpdated);
  const level = focusedLevel(rows);
  const row = rows.find((r) => r.level === level) ?? { level, status: 'unlocked' as const };
  if (last.level === 'exam') {
    const exam = examRow(squad.id, input.bestScores, squad.lastUpdated);
    return {
      kind: 'returning',
      continue: {
        squad,
        mode: 'exam',
        level,
        best: exam.best && {
          score: exam.best.correct,
          total: exam.best.total,
          outdated: exam.best.outdated,
        },
        escuadra: exam.escuadra,
      },
      starred,
    };
  }
  return {
    kind: 'returning',
    continue: {
      squad,
      mode: 'ladder',
      level,
      best: row.best && {
        score: row.best.correct,
        total: ROUND_LENGTH,
        outdated: row.best.outdated,
      },
      escuadra: isEscuadra(row),
    },
    starred,
  };
}

/** "LEVEL 2 · BEST 7/10", "LEVEL 2 · Not played yet" or "a la escuadra"; the
 *  style sets it in capitals, and the screen adds the OUTDATED mark after it. */
export function continueMeta(c: HomeContinue, messages: Messages): string {
  if (c.escuadra) return A_LA_ESCUADRA;
  if (c.mode === 'exam') return messages.home.continueExam(c.best?.score, c.best?.total);
  const level = messages.home.continueMeta(c.level, c.best?.score, ROUND_LENGTH);
  return c.best === undefined ? `${level} · ${messages.ladder.notPlayed}` : level;
}

/** Continue as one spoken button, its level read the way a picker row is. */
export function continueSpoken(name: string, c: HomeContinue, messages: Messages): string {
  const exam = c.mode === 'exam';
  const progress = c.escuadra
    ? A_LA_ESCUADRA
    : c.best === undefined
      ? exam
        ? `${messages.examMode.title}, ${messages.examMode.notTaken}`
        : `${messages.common.level(c.level)}, ${messages.ladder.notPlayed}`
      : exam
        ? `${messages.examMode.title}, ${
            c.best.outdated
              ? messages.ladder.bestOutdatedSpoken(c.best.score, c.best.total)
              : messages.ladder.yourBestSpoken(c.best.score, c.best.total)
          }`
        : c.best.outdated
          ? messages.picker.bestOutdatedSpoken(c.level, c.best.score, ROUND_LENGTH)
          : messages.picker.bestSpoken(c.level, c.best.score, ROUND_LENGTH);
  return `${messages.home.continueTeam(name)}, ${progress}`;
}
