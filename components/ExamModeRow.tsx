import { Pressable, StyleSheet, Text, View } from 'react-native';
import { OutdatedGlyph } from './ActionGlyphs';
import { ExamStamp } from './ExamStamp';
import { StampOver } from './StampOver';
import { ChevronGlyph, ClockGlyph } from './SettingsGlyphs';
import { A_LA_ESCUADRA } from '@/i18n/names';
import { useT } from '@/i18n/useT';
import { clockText } from '@/lib/duration';
import { examStatus, type ExamRow } from '@/lib/ladderView';
import {
  borderWidths,
  fontScaleCap,
  iconSize,
  opacity,
  radii,
  sizes,
  spacing,
  typography,
} from '@/theme/tokens';
import { useThemeColors } from '@/theme/useTheme';

// Exam mode on Difficulty (spec 2026-12-07 §1; canvas proposals 8 and 12),
// under the ladder: beside it, not a fourth level, and always open. On the
// right, the best's time beside its score, as a rung draws it, with a la
// escuadra or OUTDATED under them; or NOT TAKEN YET; then a chevron. Over the
// best hangs the stamp its exam earned, small and faint, in the row's top
// padding (`sizes.stamp.row`; grey once the best is outdated, as its score is).
// A current best of every player asked turns it green, as a la escuadra turns
// the focused card. One screen-reader stop, which speaks the stamp's word.
export function ExamModeRow({ row, onPress }: { row: ExamRow; onPress: () => void }) {
  const colors = useThemeColors();
  const t = useT();
  const status = examStatus(row, t);
  const best = row.best;
  const outdated = best?.outdated === true;
  const time = best?.ms === undefined ? null : clockText(best.ms);
  const stampBox = sizes.stamp.row;
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm + spacing.nudge,
      paddingVertical: spacing.md,
      paddingRight: spacing.md,
      paddingLeft: spacing.lg,
      borderRadius: radii.rung,
      borderWidth: row.escuadra ? borderWidths.thick : borderWidths.hairline,
      borderColor: row.escuadra ? colors.success : colors.hairline,
      backgroundColor: colors.surface,
    },
    text: { flex: 1, gap: spacing.xxs - spacing.hair },
    title: { ...typography.settingsLabel, color: colors.textPrimary },
    line: { ...typography.secondarySmall, color: colors.textSecondary },
    result: { alignItems: 'flex-end', gap: spacing.xxs },
    figures: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
    stampInk: { opacity: opacity.rowStamp },
    time: { ...typography.statMonoTiny, color: colors.textSecondary },
    score: {
      ...typography.rungScore,
      color: row.escuadra ? colors.successText : outdated ? colors.textMuted : colors.textPrimary,
    },
    tail: {
      ...typography.rungScoreTail,
      color: row.escuadra ? colors.successText : colors.textMuted,
    },
    tag: { ...typography.soonChip, color: colors.successText },
    outdatedTag: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
    outdatedText: { ...typography.soonChip, color: colors.textMuted },
    notTaken: {
      ...typography.soonChip,
      color: colors.textMuted,
      width: sizes.examNotTaken,
      textAlign: 'right',
    },
  });

  return (
    <Pressable
      testID="exam-mode"
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[t.examMode.title, t.examMode.line, status.spoken].join(', ')}
      style={({ pressed }) => [styles.row, pressed && { opacity: opacity.settled }]}
    >
      <ClockGlyph color={row.escuadra ? colors.success : colors.accentLine} />
      <View style={styles.text}>
        {/* One line, shrunk to fit: beside a two-digit best at 360 dp, German's
            one-word "Prüfungsmodus" would otherwise break mid-word. */}
        <Text
          style={styles.title}
          numberOfLines={1}
          adjustsFontSizeToFit
          maxFontSizeMultiplier={fontScaleCap.display}
        >
          {t.examMode.title}
        </Text>
        <Text style={styles.line}>{t.examMode.line}</Text>
      </View>
      {best ? (
        <View style={styles.result}>
          <View style={styles.figures}>
            <StampOver
              side="right"
              inset={stampBox.inset}
              lift={stampBox.lift}
              room={sizes.stamp.room * stampBox.scale}
            >
              <View style={styles.stampInk}>
                <ExamStamp
                  stamp={best.stamp}
                  tone={outdated ? colors.textMuted : undefined}
                  scale={stampBox.scale}
                  landAt={null}
                  settled
                />
              </View>
            </StampOver>
            {time !== null && (
              <Text style={styles.time} maxFontSizeMultiplier={fontScaleCap.display}>
                {time}
              </Text>
            )}
            <Text style={styles.score} maxFontSizeMultiplier={fontScaleCap.display}>
              {best.correct}
              <Text style={styles.tail} maxFontSizeMultiplier={fontScaleCap.display}>
                /{best.total}
              </Text>
            </Text>
          </View>
          {outdated ? (
            <View style={styles.outdatedTag}>
              <OutdatedGlyph color={colors.textMuted} size={iconSize.outdated} />
              <Text style={styles.outdatedText} maxFontSizeMultiplier={fontScaleCap.display}>
                {t.common.outdated}
              </Text>
            </View>
          ) : (
            row.escuadra && (
              <Text style={styles.tag} maxFontSizeMultiplier={fontScaleCap.display}>
                {A_LA_ESCUADRA}
              </Text>
            )
          )}
        </View>
      ) : (
        <Text style={styles.notTaken} maxFontSizeMultiplier={fontScaleCap.display}>
          {t.examMode.notTaken}
        </Text>
      )}
      <ChevronGlyph color={colors.textMuted} />
    </Pressable>
  );
}
