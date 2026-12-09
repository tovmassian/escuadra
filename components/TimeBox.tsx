import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useT } from '@/i18n/useT';
import { clockParts, clockText } from '@/lib/duration';
import { riseIn } from '@/lib/entering';
import type { TimeBoxModel } from '@/lib/resultsView';
import { withAlpha } from '@/lib/stageView';
import {
  borderWidths,
  fontScaleCap,
  newBestTint,
  radii,
  resultsTimeline,
  spacing,
  spotlightMotion,
  typography,
} from '@/theme/tokens';
import { useThemeColors, useThemeName } from '@/theme/useTheme';

// Results' time box (spec 2026-12-07 §2; canvas proposal 9): TIME, tagged NEW
// BEST when the round beat a current best, and beside it YOUR BEST or, after a
// new best, BEFORE. Where the two don't fit side by side (a 360 pt screen in a
// language with a long NEW BEST tag, an exam's longer score, larger text), the
// second goes under the first rather than past the box's edge. One screen-reader
// stop, read in words.
export function TimeBox({
  model,
  at,
  settled,
}: {
  model: TimeBoxModel;
  at: number;
  settled: boolean;
}) {
  const colors = useThemeColors();
  const themeName = useThemeName();
  const t = useT();
  const spokenTime = (ms: number) => t.common.timeSpoken(clockParts(ms));
  const { other } = model;
  const otherText =
    other === null
      ? null
      : [`${other.score}/${other.total}`, other.ms === undefined ? null : clockText(other.ms)]
          .filter((part) => part !== null)
          .join(' · ');
  const otherSpoken =
    other === null
      ? null
      : (other.kind === 'before' ? t.results.beforeSpoken : t.results.bestSpoken)(
          other.score,
          other.total,
          other.ms === undefined ? null : spokenTime(other.ms),
        );
  const spoken = [
    t.results.timeSpoken(spokenTime(model.ms)),
    model.newBest ? t.results.newBest : null,
    otherSpoken,
  ]
    .filter((part) => part !== null)
    .join('. ');
  const styles = StyleSheet.create({
    box: {
      marginHorizontal: spacing.lg,
      marginTop: spacing.lg,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      columnGap: spacing.xl,
      rowGap: spacing.sm,
      paddingVertical: spacing.sm + spacing.nudge,
      paddingHorizontal: spacing.md,
      borderRadius: radii.xl,
      borderWidth: borderWidths.hairline,
      borderColor: colors.hairline,
      backgroundColor: colors.surface,
    },
    cell: { gap: spacing.nudge },
    labelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    label: { ...typography.timeLabel, color: colors.textMuted },
    tag: {
      ...typography.timeTag,
      color: colors.successText,
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.nudge + spacing.hair,
      borderRadius: radii.pill,
      overflow: 'hidden',
      backgroundColor: withAlpha(colors.success, newBestTint[themeName]),
    },
    value: { ...typography.timeValue, color: colors.textPrimary },
  });

  return (
    <Animated.View
      entering={riseIn(settled, spotlightMotion.rise, resultsTimeline.rise, at)}
      style={styles.box}
      accessible
      accessibilityLabel={spoken}
    >
      <View style={styles.cell}>
        <View style={styles.labelRow}>
          <Text style={styles.label} maxFontSizeMultiplier={fontScaleCap.display}>
            {t.results.time}
          </Text>
          {model.newBest ? (
            <Text style={styles.tag} maxFontSizeMultiplier={fontScaleCap.display}>
              {t.results.newBest}
            </Text>
          ) : null}
        </View>
        <Text style={styles.value} maxFontSizeMultiplier={fontScaleCap.display}>
          {clockText(model.ms)}
        </Text>
      </View>
      {other === null ? null : (
        <View style={styles.cell}>
          <Text style={styles.label} maxFontSizeMultiplier={fontScaleCap.display}>
            {other.kind === 'before' ? t.results.before : t.results.yourBest}
          </Text>
          <Text style={styles.value} maxFontSizeMultiplier={fontScaleCap.display}>
            {otherText}
          </Text>
        </View>
      )}
    </Animated.View>
  );
}
