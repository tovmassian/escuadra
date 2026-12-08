import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { EscuadraMark } from '@/components/EscuadraMark';
import { EscuadraStrike } from '@/components/EscuadraStrike';
import { ExamStamp } from '@/components/ExamStamp';
import { useT } from '@/i18n/useT';
import { scoreLabel, type ResultTier, type Stamp } from '@/lib/resultsView';
import { MARK_VIEWBOX, markGeometry } from '@/theme/brand';
import {
  durations,
  fontScaleCap,
  resultsTimeline,
  sizes,
  spacing,
  spotlightMotion,
  strikeTiming,
  typography,
} from '@/theme/tokens';
import { useThemeColors } from '@/theme/useTheme';

// Results' score, counting up as the strip fills. A level's has the escuadra
// corner at its top right: two grey bars on a fail; on a pass, the strike,
// mounted at `strikeAt`. The exam's has its stamp instead, where the corner was:
// over the "/N", out of the row's layout, so neither the score nor anything
// under it ever moves (`ExamStamp`, spec 2026-12-07 §1, The stamp). It lands at
// `stampAt`, once the count has finished and the tail is where it stays. A
// flawless score is green and pops at `strikeAt`. Settled (Reduce Motion, a
// skipped or unplayed celebration), it shows the final score and the strike's
// resting mark or the stamp at once. The landing haptic is `useCelebration`'s.
// Shared by both Results screens (spec 2026-12-07 §5).
export function ResultScore({
  correct,
  attempted,
  outcomes,
  tier,
  stamp,
  stampAt,
  strikeAt,
  settled,
}: {
  correct: number;
  attempted: number;
  outcomes: boolean[];
  tier: ResultTier;
  /** The exam's stamp, in place of the corner; null on a level. */
  stamp: Stamp | null;
  stampAt: number | null;
  strikeAt: number | null;
  settled: boolean;
}) {
  const colors = useThemeColors();
  const t = useT();
  const passed = tier !== 'fail';
  const flawless = tier === 'excellent';
  // The corner is a level's alone; the exam is stamped instead.
  const hasCorner = stamp === null;
  const timing = flawless ? strikeTiming.excellent : strikeTiming.passed;
  const [shown, setShown] = useState(settled ? correct : 0);
  const [struck, setStruck] = useState(passed && settled);
  const pop = useSharedValue(1);

  useEffect(() => {
    if (settled) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    // One step per green segment, as it finishes filling.
    let count = 0;
    outcomes.forEach((ok, i) => {
      if (!ok) return;
      count += 1;
      const value = count;
      timers.push(
        setTimeout(
          () => setShown(value),
          i * resultsTimeline.segmentStagger + resultsTimeline.segmentFill,
        ),
      );
    });
    if (hasCorner && passed && strikeAt !== null) {
      timers.push(setTimeout(() => setStruck(true), strikeAt));
    }
    if (flawless && strikeAt !== null) {
      pop.value = withDelay(
        strikeAt,
        withSequence(
          withTiming(spotlightMotion.streakPopScale, { duration: durations.pop }),
          withTiming(1, { duration: durations.popSettle }),
        ),
      );
    }
    return () => {
      timers.forEach(clearTimeout);
      cancelAnimation(pop);
    };
    // Once, on mount: the round is over, and a skip re-keys the screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  const corner = sizes.corner.results;
  // Sized so the strike's crossbar is `corner.arm` long, and placed so the
  // crossbar's top right meets the row's top right, where the bars sit on a
  // fail.
  const { crossbar } = markGeometry;
  const strikeSize = (corner.arm * MARK_VIEWBOX) / crossbar.w;
  const unit = strikeSize / MARK_VIEWBOX;
  const frameColor = flawless ? colors.success : colors.accentLine;
  const over = sizes.stamp.overTail;
  const styles = StyleSheet.create({
    row: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'baseline',
    },
    // Room at the right for the corner.
    cornerRoom: { paddingRight: corner.arm + spacing.md },
    // The stamp hangs over the tail from the tail's own box, past the row's
    // right edge, in a box wider than any stamp, so its word never wraps.
    stamp: {
      position: 'absolute',
      left: over.left,
      bottom: '100%',
      marginBottom: over.lift,
      width: sizes.stamp.room,
      alignItems: 'flex-start',
    },
    count: { ...typography.scoreDisplay, color: flawless ? colors.success : colors.textPrimary },
    tail: { ...typography.scoreTail, color: colors.textMuted },
    crossbar: {
      position: 'absolute',
      top: 0,
      right: 0,
      width: corner.arm,
      height: corner.bar,
      backgroundColor: colors.textMuted,
    },
    post: {
      position: 'absolute',
      top: 0,
      right: 0,
      width: corner.bar,
      height: corner.arm,
      backgroundColor: colors.textMuted,
    },
    strike: {
      position: 'absolute',
      top: -crossbar.y * unit,
      right: -(MARK_VIEWBOX - crossbar.x - crossbar.w) * unit,
    },
  });

  return (
    <View
      style={[styles.row, hasCorner ? styles.cornerRoom : null]}
      accessible
      accessibilityLabel={scoreLabel(correct, attempted, stamp, t)}
    >
      <Animated.Text style={[styles.count, popStyle]} maxFontSizeMultiplier={fontScaleCap.display}>
        {shown}
      </Animated.Text>
      {/* The tail's own box: the row aligns it by the text's baseline, and the
        stamp hangs from it. */}
      <View>
        <Text style={styles.tail} maxFontSizeMultiplier={fontScaleCap.display}>
          /{attempted}
        </Text>
        {stamp !== null ? (
          <View style={styles.stamp} pointerEvents="none">
            <ExamStamp stamp={stamp} landAt={stampAt} settled={settled} />
          </View>
        ) : null}
      </View>
      {hasCorner && passed && struck ? (
        <View style={styles.strike} pointerEvents="none">
          {settled ? (
            <EscuadraMark
              size={strikeSize}
              color={frameColor}
              ballColor={colors.success}
              showTrail={flawless}
            />
          ) : (
            <EscuadraStrike
              size={strikeSize}
              color={frameColor}
              ballColor={colors.success}
              timing={timing}
            />
          )}
        </View>
      ) : null}
      {hasCorner && !passed ? (
        <>
          <View style={styles.crossbar} />
          <View style={styles.post} />
        </>
      ) : null}
    </View>
  );
}
