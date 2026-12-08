import { ResultScore } from '@/components/ResultScore';
import { RoundWall } from '@/components/RoundWall';
import { TimeBox } from '@/components/TimeBox';
import { riseIn } from '@/lib/entering';
import type { Beats } from '@/lib/celebration';
import type { ResultTier, Stamp, TimeBoxModel } from '@/lib/resultsView';
import {
  fontScaleCap,
  resultsTimeline,
  spacing,
  spotlightMotion,
  typography,
} from '@/theme/tokens';
import { useThemeColors } from '@/theme/useTheme';
import type { Ref } from 'react';
import { StyleSheet, View, type TextInstance } from 'react-native';
import Animated from 'react-native-reanimated';

// The head of both Results screens (spec 2026-12-07 §5): on a flawless round
// the wall of its shirt numbers behind the score, then the score with its
// escuadra corner, or the exam's stamp, the title, the verdict, and the time box
// under them. Each part enters at its beat of `useCelebration`'s timeline.
export function ResultsHeader({
  tier,
  stamp,
  score,
  strip,
  title,
  titleRef,
  verdict,
  time,
  beats,
  settled,
}: {
  tier: ResultTier;
  /** The exam's stamp, in place of the corner (`resultStamp`); null on a level. */
  stamp: Stamp | null;
  score: { correct: number; attempted: number };
  /** The round strip's segments: the wall's numbers and the count's steps. */
  strip: { no: number; correct: boolean }[];
  title: string;
  /** The screen's header, which `useTitleFocus` hands the screen reader. */
  titleRef: Ref<TextInstance>;
  /** `spoken` when the verdict reads differently aloud. */
  verdict: { text: string; spoken?: string } | null;
  time: TimeBoxModel;
  beats: Beats;
  settled: boolean;
}) {
  const colors = useThemeColors();
  const styles = StyleSheet.create({
    scoreBlock: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs, gap: spacing.xs },
    title: {
      ...typography.titleDisplay,
      color: tier === 'excellent' ? colors.success : colors.textPrimary,
    },
    verdict: { ...typography.secondary, color: colors.textSecondary },
  });
  const rise = (at: number) =>
    riseIn(settled, spotlightMotion.numberRise, resultsTimeline.rise, at);

  return (
    <>
      <View>
        {tier === 'excellent' && beats.wall !== null ? (
          <RoundWall numbers={strip.map((s) => s.no)} at={beats.wall} settled={settled} />
        ) : null}
        <View style={styles.scoreBlock}>
          <ResultScore
            correct={score.correct}
            attempted={score.attempted}
            outcomes={strip.map((s) => s.correct)}
            tier={tier}
            stamp={stamp}
            stampAt={beats.stamp}
            strikeAt={beats.strike}
            settled={settled}
          />
          <Animated.Text
            ref={titleRef}
            entering={rise(beats.title)}
            style={styles.title}
            maxFontSizeMultiplier={fontScaleCap.display}
            accessibilityRole="header"
          >
            {title}
          </Animated.Text>
          {verdict ? (
            <Animated.Text
              entering={rise(beats.verdict)}
              style={styles.verdict}
              accessibilityLabel={verdict.spoken}
            >
              {verdict.text}
            </Animated.Text>
          ) : null}
        </View>
      </View>
      <TimeBox model={time} at={beats.time} settled={settled} />
    </>
  );
}
