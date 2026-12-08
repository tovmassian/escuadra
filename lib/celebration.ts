// When each beat of Results' celebration starts (spec 2026-12-07 §4), in ms
// from Results opening. Pure, so the timeline is tested. A fail keeps the 2.0
// timeline, and a pass does too, moved later when its strip is longer than a
// level's 10 (an exam's); a flawless round times its beats from its strip's
// length, so an exam's 23 runs longer than a level's 10.
import type { ResultTier } from '@/lib/resultsView';
import { resultsTimeline, strikeTiming } from '@/theme/tokens';

/** When the strip's last segment has filled: 480 ms for 10, `passBeat`. */
export function stripEnd(segments: number): number {
  return Math.max(0, segments - 1) * resultsTimeline.segmentStagger + resultsTimeline.segmentFill;
}

export interface Beats {
  /** The strike mounts and a flawless score pops. Null on a fail. */
  strike: number | null;
  title: number;
  verdict: number;
  time: number;
  /** The missed cards' or the circles' label. */
  label: number;
  /** The first card or circle; the rest `cardStagger` or `circleStagger` apart. */
  list: number;
  /** The wall rises. Only on a flawless round. */
  wall: number | null;
  /** The first action; the rest `actionsStagger` apart. */
  actions: number;
  /** The ball lands, with its haptic. Null on a fail. */
  lands: number | null;
  /** Nothing moves after this: the tips and the rating prompt wait from here. */
  end: number;
}

export function beats(tier: ResultTier, segments: number): Beats {
  const tl = resultsTimeline;
  if (tier === 'excellent') {
    const s = stripEnd(segments);
    const list = s + tl.flawless.list;
    const actions = list + Math.max(0, segments - 1) * tl.circleStagger + tl.actionsAfter;
    const strike = strikeTiming.excellent;
    return {
      strike: s,
      title: s + tl.flawless.title,
      verdict: s + tl.flawless.verdict,
      time: s + tl.flawless.time,
      label: s + tl.flawless.label,
      list,
      wall: s + tl.flawless.wall,
      actions,
      lands: s + strike.ballDelay + strike.ballDuration,
      end: actions + 2 * tl.actionsStagger + tl.rise,
    };
  }
  // A pass strikes once its strip has filled: at `passBeat` for a level's 10,
  // later for any strip longer than `passBeat` allows (every exam: squads run
  // 11 to 33), whose whole timeline moves by the difference
  // (spec 2026-12-07 §1: a passed exam has a passed level's motion). A fail has
  // no strike and keeps the 2.0 timeline.
  const shift = tier === 'fail' ? 0 : Math.max(0, stripEnd(segments) - tl.passBeat);
  const beat = (tier === 'fail' ? tl.failBeat : tl.passBeat) + shift;
  const strike = strikeTiming.passed;
  return {
    strike: tier === 'fail' ? null : beat,
    title: beat,
    verdict: beat + tl.actionsStagger,
    time: beat + 2 * tl.actionsStagger,
    label: beat,
    list: beat,
    wall: null,
    actions: beat + tl.actionsAfter,
    lands: tier === 'fail' ? null : beat + strike.ballDelay + strike.ballDuration,
    end: tl.celebrated + shift,
  };
}
