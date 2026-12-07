import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { LanguagePreference } from '@/i18n/resolveLanguage';
import { migrateBestScores, nextBest, type BestScore, type RoundRecord } from '@/lib/bestScore';
import type { RoundLevel } from '@/lib/questionEngine';
import { withoutSquad } from '@/lib/reset';
import { scoreKey } from '@/lib/scoring';
import { listSquads } from '@/lib/squads';
import { toggleStarred } from '@/lib/starred';
import type { StudyView } from '@/lib/studyView';
import { trimQueue, withoutSent, type QueuedSignal } from '@/lib/telemetryQueue';
import type { TipScreen } from '@/lib/tips';
import type { ThemePreference } from '@/theme/tokens';

// Re-exported so existing importers (e.g. `app/index.tsx`) keep working —
// `scoreKey` is a scoring scalar defined once in `lib/scoring.ts`, not here.
export { scoreKey };

export interface LastPlayed {
  squadId: string;
  /** A level, or `'exam'` when Exam mode was played last (spec 2026-12-07 §1). */
  level: RoundLevel;
}

interface ProgressState {
  /** Key: `${squadId}:${level}` or `${squadId}:exam`. Each best keeps the squad's
   *  `lastUpdated` from when it was set, so a later squad update marks it
   *  outdated (#180), and its time (2.1.0). */
  bestScores: Record<string, BestScore>;
  /** Backs Home's Continue button (#181) — the most recent team+level a round
   *  was started for, regardless of how it finished. */
  lastPlayed: LastPlayed | null;
  /** Appearance preference. `'system'` follows the device setting; an explicit
   *  value pins one theme. Survives `reset()`, which clears game progress
   *  only — reverting someone's appearance choice alongside their scores
   *  would be a surprise, and the two are unrelated. */
  themePreference: ThemePreference;
  /** The app's language (#141): `'system'` follows the phone, an explicit
   *  language pins it. A preference like `themePreference`, so it survives
   *  `reset()`. Set by Settings' language sheet (#175). */
  languagePreference: LanguagePreference;
  /** Random UUID created once per installation, the anonymous `clientUser`
   *  for telemetry. Null until the root layout creates it after hydration.
   *  Survives `reset()`; a reinstall clears storage and so gets a new one. */
  installId: string | null;
  /** Settings' opt-out. Off means `lib/telemetry.ts` sends nothing.
   *  Survives `reset()` for the same reason as `themePreference`. */
  telemetryEnabled: boolean;
  /** Usage statistics waiting to be sent (#221), oldest first, as the SDK built
   *  them, so a round played offline is counted when a connection comes back.
   *  Switching usage statistics off empties it, and so does `factoryReset`;
   *  `reset()` keeps it, since clearing scores says nothing about statistics. */
  telemetryQueue: QueuedSignal[];
  /** Settings' Vibration switch (spec §7, #175). Off means `lib/haptics.ts`
   *  plays nothing. On by default; survives `reset()` like the other settings. */
  haptics: boolean;
  /** Study's grid or list view (spec §5.1). A preference like `themePreference`,
   *  so it survives `reset()`. */
  studyView: StudyView;
  /** The app version that last asked the OS for its store-rating dialog
   *  (#57), so each version asks at most once. Null until one has. Survives
   *  `reset()`: clearing scores should not earn a second ask. */
  reviewAskedVersion: string | null;
  /** Your squads (#179): the squad ids starred on Difficulty, newest first.
   *  A preference like `themePreference`, so it survives `reset()`. */
  starredSquads: string[];
  /** How to play (#183): the screens whose tips have shown, each once. A
   *  preference like `themePreference`, so it survives `reset()`. */
  tipsSeen: TipScreen[];
  /** Skip tips: no screen shows its tips again. Survives `reset()`. */
  tipsSkipped: boolean;
  /** `squadUpdated` is the squad's current `lastUpdated`. */
  recordScore: (
    squadId: string,
    level: RoundLevel,
    round: RoundRecord,
    squadUpdated: string,
  ) => void;
  setLastPlayed: (squadId: string, level: RoundLevel) => void;
  setThemePreference: (preference: ThemePreference) => void;
  setLanguagePreference: (preference: LanguagePreference) => void;
  setInstallId: (installId: string) => void;
  setTelemetryEnabled: (enabled: boolean) => void;
  /** Queues a built signal, then trims the queue as of `now` (`trimQueue`). */
  pushTelemetry: (signal: QueuedSignal, now: number) => void;
  /** Removes the signals a flush handed over, by identity. */
  dropTelemetry: (sent: readonly QueuedSignal[]) => void;
  setHaptics: (enabled: boolean) => void;
  setStudyView: (view: StudyView) => void;
  setReviewAskedVersion: (version: string) => void;
  toggleStar: (squadId: string) => void;
  markTipsSeen: (screen: TipScreen) => void;
  skipTips: () => void;
  reset: () => void;
  /** Start one team over (#197): that squad's best scores only. Continue,
   *  the star and the tips stay, so Home offers the team again at level 1. */
  resetSquad: (squadId: string) => void;
  /** Reset Escuadra (#197): every field back to first launch, except the
   *  usage statistics choice, which a reset never turns back on, and
   *  `reviewAskedVersion`, so a reset earns no second rating prompt.
   *  `installId` is replaced by the one given. */
  factoryReset: (installId: string) => void;
}

type ProgressData = {
  [
    K in keyof ProgressState as ProgressState[K] extends (...args: never[]) => unknown ? never : K
  ]: ProgressState[K];
};

/** First launch. `factoryReset` returns to it. */
const INITIAL: ProgressData = {
  bestScores: {},
  lastPlayed: null,
  themePreference: 'system',
  languagePreference: 'system',
  installId: null,
  telemetryEnabled: true,
  telemetryQueue: [],
  haptics: true,
  studyView: 'grid',
  reviewAskedVersion: null,
  starredSquads: [],
  tipsSeen: [],
  tipsSkipped: false,
};

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      ...INITIAL,
      recordScore: (squadId, level, round, squadUpdated) =>
        set((s) => {
          const key = scoreKey(squadId, level);
          const prev = s.bestScores[key];
          // A first round of 0/10 is still kept: a score the ladder and picker
          // should show as played.
          const next = nextBest(prev, round, squadUpdated);
          return { bestScores: next === prev ? s.bestScores : { ...s.bestScores, [key]: next } };
        }),
      setLastPlayed: (squadId, level) => set({ lastPlayed: { squadId, level } }),
      setThemePreference: (themePreference) => set({ themePreference }),
      setLanguagePreference: (languagePreference) => set({ languagePreference }),
      setInstallId: (installId) => set((s) => (s.installId === null ? { installId } : s)),
      // Off empties the queue: nothing made while statistics were on is sent after.
      setTelemetryEnabled: (telemetryEnabled) =>
        set(telemetryEnabled ? { telemetryEnabled } : { telemetryEnabled, telemetryQueue: [] }),
      pushTelemetry: (signal, now) =>
        set((s) => ({ telemetryQueue: trimQueue([...s.telemetryQueue, signal], now) })),
      dropTelemetry: (sent) =>
        set((s) => ({ telemetryQueue: withoutSent(s.telemetryQueue, sent) })),
      setHaptics: (haptics) => set({ haptics }),
      setStudyView: (studyView) => set({ studyView }),
      setReviewAskedVersion: (reviewAskedVersion) => set({ reviewAskedVersion }),
      toggleStar: (squadId) =>
        set((s) => ({ starredSquads: toggleStarred(s.starredSquads, squadId) })),
      markTipsSeen: (screen) =>
        set((s) => (s.tipsSeen.includes(screen) ? s : { tipsSeen: [...s.tipsSeen, screen] })),
      skipTips: () => set({ tipsSkipped: true }),
      reset: () => set({ bestScores: {}, lastPlayed: null }),
      resetSquad: (squadId) => set((s) => ({ bestScores: withoutSquad(s.bestScores, squadId) })),
      factoryReset: (installId) =>
        set((s) => ({
          ...INITIAL,
          installId,
          telemetryEnabled: s.telemetryEnabled,
          reviewAskedVersion: s.reviewAskedVersion,
        })),
    }),
    {
      name: 'escuadra-progress',
      storage: createJSONStorage(() => AsyncStorage),
      // 1 (#180): a best score keeps its squad's date. Version 0 kept bare
      // numbers; `migrateBestScores` dates them as current.
      version: 1,
      migrate: migrateProgress,
    },
  ),
);

const lastUpdatedById = () => new Map(listSquads().map((s) => [s.id, s.lastUpdated]));

/** Brings a persisted state from an older `version` up to the current shape. */
export function migrateProgress(persisted: unknown, version: number): ProgressState {
  const state = (persisted ?? {}) as Record<string, unknown>;
  if (version < 1 && state.bestScores !== undefined) {
    const dates = lastUpdatedById();
    state.bestScores = migrateBestScores(state.bestScores as Record<string, number>, (id) =>
      dates.get(id),
    );
  }
  return state as unknown as ProgressState;
}

/**
 * `true` once the persisted state has been read back off disk. Anything that
 * renders a best score should wait for this, otherwise it flashes zeroes on a
 * cold start.
 */
export function useProgressHydrated() {
  const [hydrated, setHydrated] = useState(() => useProgress.persist.hasHydrated());

  useEffect(() => {
    const unsub = useProgress.persist.onFinishHydration(() => setHydrated(true));
    if (useProgress.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  return hydrated;
}
