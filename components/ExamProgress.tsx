import type { Ref } from 'react';
import { StyleSheet, View, type ViewInstance } from 'react-native';
import { useT } from '@/i18n/useT';
import { radii, sizes, spacing } from '@/theme/tokens';
import { useThemeColors } from '@/theme/useTheme';

// The exam's progress (spec 2026-12-07 §10 proposal 1): one continuous bar,
// since 23 segments would be too thin to read, filled to the player on screen
// as the board draws it (7 of 23 is 30%). The count itself sits in the top bar.
export function ExamProgress({
  ref,
  n,
  total,
}: {
  /** Where a screen reader waits while an answer's control goes (`useFocusHandOff`). */
  ref?: Ref<ViewInstance>;
  n: number;
  total: number;
}) {
  const colors = useThemeColors();
  const t = useT();
  const styles = StyleSheet.create({
    track: {
      height: sizes.examProgress,
      marginHorizontal: spacing.md,
      borderRadius: radii.pill,
      backgroundColor: colors.hairline,
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
      width: `${(100 * n) / total}%`,
      borderRadius: radii.pill,
      backgroundColor: colors.textPrimary,
    },
  });

  return (
    <View
      ref={ref}
      style={styles.track}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t.exam.progressSpoken(n, total)}
      accessibilityValue={{ min: 1, max: total, now: n }}
    >
      <View style={styles.fill} />
    </View>
  );
}
