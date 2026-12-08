import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { useScreenReader } from '@/hooks/useScreenReader';
import { beats, type Beats } from '@/lib/celebration';
import { feedback } from '@/lib/haptics';
import type { ResultTier } from '@/lib/resultsView';

/**
 * Results' celebration (spec 2026-12-07 §4): its beats, whether it has reached
 * its end frame, and the haptic as the ball (or the exam's stamp) lands.
 * - `settled`: the end frame. Under Reduce Motion from the start; on a flawless
 *   round also with a screen reader on (the score is announced instead), or once
 *   a tap has skipped it. The screen re-keys its animated content when this
 *   turns true, so every entering animation starts at its end.
 * - `celebrated`: the celebration is over, so the tips and the rating prompt
 *   may start their waits.
 * A pass or fail keeps the 2.0 motion (a passed exam's moved later, after its
 * strip): a tap does not skip it.
 * `stamped`: the exam's stamp lands (`beats`); a pass's haptic comes as it does.
 */
export function useCelebration(
  tier: ResultTier,
  segments: number,
  scoreSpoken: string,
  stamped = false,
): { settled: boolean; celebrated: boolean; skip: () => void; beats: Beats } {
  const reduced = useReduceMotion();
  const screenReader = useScreenReader();
  const flawless = tier === 'excellent';
  const [timeline] = useState(() => beats(tier, segments, stamped));
  const [skipped, setSkipped] = useState(false);
  const settled = reduced || skipped || (flawless && screenReader);
  const [celebrated, setCelebrated] = useState(false);
  const landed = useRef(false);

  const land = useCallback(() => {
    if (landed.current || timeline.lands === null) return;
    landed.current = true;
    feedback(flawless ? 'escuadra' : 'passed');
  }, [flawless, timeline.lands]);

  useEffect(() => {
    if (settled) {
      land();
      setCelebrated(true);
      return;
    }
    const timers = [
      ...(timeline.lands === null ? [] : [setTimeout(land, timeline.lands)]),
      setTimeout(() => setCelebrated(true), timeline.end),
    ];
    return () => timers.forEach(clearTimeout);
  }, [settled, land, timeline]);

  useEffect(() => {
    if (flawless && screenReader) AccessibilityInfo.announceForAccessibility(scoreSpoken);
    // Once, when a screen reader is found on a flawless Results.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flawless && screenReader]);

  const skip = useCallback(() => {
    if (flawless) setSkipped(true);
  }, [flawless]);

  return { settled, celebrated, skip, beats: timeline };
}
