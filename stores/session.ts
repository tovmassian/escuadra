// Ephemeral round state — deliberately NOT wrapped in zustand's `persist`.
// A half-finished round must not survive an app restart
// (.claude/rules/stores.md). Plain in-memory zustand state already survives
// ordinary navigation within one JS runtime (Question -> Results), which is
// all "resume mid-round" ever needs; it's gone the moment the app is actually
// killed and reopened. Do not "helpfully" add persistence here later — that's
// the bug this comment exists to prevent.
import { create } from 'zustand';
import type { BestScore } from '@/lib/bestScore';
import type { ExamPools } from '@/lib/examPools';
import {
  buildExam,
  buildRound,
  isQuestionCorrect,
  type Level,
  type Question,
  type RoundLevel,
} from '@/lib/questionEngine';
import type { RosterEntry, Squad } from '@/types/squad';

export interface AnsweredPart {
  pickedIndex: number;
  correct: boolean;
}

export interface QuestionResult {
  question: Question;
  parts: (AnsweredPart | null)[];
  /** null until the question's last part is answered. */
  correct: boolean | null;
  /** Exam mode: the part Don't know was pressed on. That part and every later
   *  one stay unanswered, and the player is missed (spec 2026-12-07 §1). */
  dontKnowAt?: number;
}

export type SessionPhase = 'idle' | 'playing' | 'complete';

interface SessionState {
  squadId: string | null;
  squadName: string | null;
  level: RoundLevel | null;
  questions: Question[];
  currentIndex: number;
  /** Drives progressive reveal/collapse within one question (L2 has 2 parts, L3 has 3). */
  currentPartIndex: number;
  results: QuestionResult[];
  phase: SessionPhase;
  /** Whether any round had been completed before this one, noted by the
   *  question screen as this round completes, before its score is recorded.
   *  Results reads it for the store-rating prompt's "not on the first round
   *  ever" (#57). False until noted; a new round starts it over. */
  earlierRounds: boolean;
  /** The round's active time so far (#221), added by the question screen's clock
   *  stretch by stretch, so a round resumed after Back keeps it. A new round
   *  starts it at 0. */
  activeMs: number;
  /** The best this round had to beat, noted by the question screen as the round
   *  completes, before its score is recorded. Results reads it for its time box
   *  (spec 2026-12-07 §2). Undefined on a first round; a new round clears it. */
  previousBest: BestScore | undefined;

  startRound: (squad: Squad, roster: RosterEntry[], level: Level, seed?: number) => void;
  startExam: (squad: Squad, roster: RosterEntry[], pools: ExamPools, seed?: number) => void;
  /** Grades the current part and moves on. On a level a wrong part ends the
   *  question and the screen calls `advanceQuestion`. On the exam every part is
   *  asked, nothing is said until Results, and the last part moves straight to
   *  the next player; `null` is Don't know, which ends the player. */
  answerPart: (pickedIndex: number | null) => void;
  setPreviousBest: (best: BestScore | undefined) => void;
  /** Continue button: moves to the next question, or flips phase to 'complete'. */
  advanceQuestion: () => void;
  setEarlierRounds: (earlierRounds: boolean) => void;
  /** Adds a stretch of play; a negative one (a clock that moved back) adds nothing. */
  addActiveMs: (ms: number) => void;
  reset: () => void;
}

const initialState = {
  squadId: null,
  squadName: null,
  questions: [],
  currentIndex: 0,
  currentPartIndex: 0,
  results: [],
  phase: 'idle' as SessionPhase,
  earlierRounds: false,
  activeMs: 0,
  previousBest: undefined as BestScore | undefined,
  level: null as RoundLevel | null,
};

function roundState(squad: Squad, level: RoundLevel, questions: Question[]) {
  return {
    squadId: squad.id,
    squadName: squad.name,
    level,
    questions,
    currentIndex: 0,
    currentPartIndex: 0,
    results: questions.map((question) => ({
      question,
      parts: question.parts.map(() => null),
      correct: null,
    })),
    phase: 'playing' as SessionPhase,
    earlierRounds: false,
    activeMs: 0,
    previousBest: undefined,
  };
}

export const useSession = create<SessionState>()((set, get) => ({
  ...initialState,

  startRound: (squad, roster, level, seed) => {
    set(roundState(squad, level, buildRound({ squad, roster, level, seed: seed ?? Date.now() })));
  },

  startExam: (squad, roster, pools, seed) => {
    const questions = buildExam({
      squad,
      roster,
      clubs: pools.clubs,
      nationalities: pools.nationalities,
      seed: seed ?? Date.now(),
    });
    set(roundState(squad, 'exam', questions));
  },

  answerPart: (pickedIndex) => {
    const { phase, level, questions, currentIndex, currentPartIndex, results } = get();
    // A second tap after the exam completes (before the screen navigates) must
    // not re-grade the last player's part 0.
    if (phase !== 'playing') return;
    const question = questions[currentIndex];
    const part = question?.parts[currentPartIndex];
    const existing = results[currentIndex];
    if (!question || !part || !existing) return;
    const exam = level === 'exam';
    if (pickedIndex === null && !exam) return;

    const nextParts = existing.parts.slice();
    let over: boolean;
    if (pickedIndex === null) {
      over = true;
    } else {
      const isCorrect = pickedIndex === part.correctIndex;
      nextParts[currentPartIndex] = { pickedIndex, correct: isCorrect };
      const isLastPart = currentPartIndex === question.parts.length - 1;
      // No partial credit, so on a level a wrong pick already dooms the
      // question: stop asking. The exam asks every part and says nothing
      // until Results (spec 2026-12-07 §1).
      over = isLastPart || (!exam && !isCorrect);
    }
    const correct = over
      ? pickedIndex !== null &&
        isQuestionCorrect(
          question,
          nextParts.map((p) => p?.pickedIndex ?? null),
        )
      : null;

    const nextResults = results.slice();
    nextResults[currentIndex] = {
      ...existing,
      parts: nextParts,
      correct,
      ...(pickedIndex === null ? { dontKnowAt: currentPartIndex } : {}),
    };

    if (exam && over) {
      const last = currentIndex >= questions.length - 1;
      // The last player leaves the part where it is, as a level does: the screen
      // keeps drawing the part just answered, so nothing redraws, and TalkBack's
      // live region reads no stale prompt, as Results opens.
      set({
        results: nextResults,
        ...(last
          ? { phase: 'complete' as SessionPhase }
          : { currentIndex: currentIndex + 1, currentPartIndex: 0 }),
      });
      return;
    }
    set({ results: nextResults, currentPartIndex: over ? currentPartIndex : currentPartIndex + 1 });
  },

  advanceQuestion: () => {
    const { currentIndex, questions } = get();
    if (currentIndex >= questions.length - 1) {
      set({ phase: 'complete' });
      return;
    }
    set({ currentIndex: currentIndex + 1, currentPartIndex: 0 });
  },

  setEarlierRounds: (earlierRounds) => set({ earlierRounds }),

  setPreviousBest: (previousBest) => set({ previousBest }),

  addActiveMs: (ms) => set((s) => ({ activeMs: s.activeMs + Math.max(0, ms) })),

  reset: () => set(initialState),
}));

export function selectScore(results: QuestionResult[]): { correct: number; attempted: number } {
  let correct = 0;
  let attempted = 0;
  for (const r of results) {
    if (r.correct !== null) attempted += 1;
    if (r.correct === true) correct += 1;
  }
  return { correct, attempted };
}

export function selectMissed(results: QuestionResult[]): QuestionResult[] {
  return results.filter((r) => r.correct === false);
}
