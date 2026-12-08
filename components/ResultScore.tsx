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
import { useT } from '@/i18n/useT';
import type { CornerTone, ResultTier } from '@/lib/resultsView';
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

// Results' score, counting up as the strip fills, with the escuadra corner at
// its top right: two bars on a fail, grey on a level and red on the exam
// (`failCornerTone`); on a pass, the strike, mounted at `strikeAt`. A flawless
// score is green and pops as the strike starts. Settled (Reduce Motion, a
// skipped or unplayed celebration), it shows the final score and the strike's
// resting mark at once. The landing haptic is `useCelebration`'s. Shared by
// both Results screens (spec 2026-12-07 §5).
export function ResultScore({
  correct,
  attempted,
  outcomes,
  tier,
  failTone,
  strikeAt,
  settled,
}: {
  correct: number;
  attempted: number;
  outcomes: boolean[];
  tier: ResultTier;
  failTone: CornerTone;
  strikeAt: number | null;
  settled: boolean;
}) {
  const colors = useThemeColors();
  const t = useT();
  const passed = tier !== 'fail';
  const flawless = tier === 'excellent';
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
    if (passed && strikeAt !== null) timers.push(setTimeout(() => setStruck(true), strikeAt));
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
  const failColor = failTone === 'miss' ? colors.error : colors.textMuted;
  const styles = StyleSheet.create({
    row: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'baseline',
      paddingRight: corner.arm + spacing.md,
    },
    count: { ...typography.scoreDisplay, color: flawless ? colors.success : colors.textPrimary },
    tail: { ...typography.scoreTail, color: colors.textMuted },
    crossbar: {
      position: 'absolute',
      top: 0,
      right: 0,
      width: corner.arm,
      height: corner.bar,
      backgroundColor: failColor,
    },
    post: {
      position: 'absolute',
      top: 0,
      right: 0,
      width: corner.bar,
      height: corner.arm,
      backgroundColor: failColor,
    },
    strike: {
      position: 'absolute',
      top: -crossbar.y * unit,
      right: -(MARK_VIEWBOX - crossbar.x - crossbar.w) * unit,
    },
  });

  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={t.common.scoreSpoken(correct, attempted)}
    >
      <Animated.Text style={[styles.count, popStyle]} maxFontSizeMultiplier={fontScaleCap.display}>
        {shown}
      </Animated.Text>
      <Text style={styles.tail} maxFontSizeMultiplier={fontScaleCap.display}>
        /{attempted}
      </Text>
      {passed ? (
        struck ? (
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
        ) : null
      ) : (
        <>
          <View style={styles.crossbar} />
          <View style={styles.post} />
        </>
      )}
    </View>
  );
}
