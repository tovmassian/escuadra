import { Pressable, StyleSheet, Text, View } from 'react-native';
import { OutdatedGlyph } from './ActionGlyphs';
import { ChevronGlyph, ClockGlyph } from './SettingsGlyphs';
import { useT } from '@/i18n/useT';
import { examStatus, type ExamRow } from '@/lib/ladderView';
import {
  borderWidths,
  fontScaleCap,
  iconSize,
  opacity,
  radii,
  spacing,
  typography,
} from '@/theme/tokens';
import { useThemeColors } from '@/theme/useTheme';

// Exam mode on Difficulty (spec 2026-12-07 §1; canvas proposals 8 and 12),
// under the ladder: beside it, not a fourth level, and always open. The best
// and its time, or NOT TAKEN YET, and a chevron. A current best of every
// player asked turns it green, as a la escuadra turns the focused card. One
// screen-reader stop.
export function ExamModeRow({ row, onPress }: { row: ExamRow; onPress: () => void }) {
  const colors = useThemeColors();
  const t = useT();
  const status = examStatus(row, t);
  const outdated = row.best?.outdated === true;
  const tint = row.escuadra ? colors.success : colors.textMuted;
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm + spacing.nudge,
      padding: spacing.md,
      borderRadius: radii.rung,
      borderWidth: borderWidths.thick,
      borderColor: row.escuadra ? colors.success : colors.border,
      backgroundColor: colors.surface,
    },
    text: { flex: 1, gap: spacing.xxs - spacing.hair },
    title: { ...typography.settingsLabel, color: colors.textPrimary },
    line: { ...typography.secondarySmall, color: colors.textSecondary },
    statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs + spacing.hair },
    status: {
      ...typography.ladderCardStatus,
      color: outdated ? colors.textMuted : row.escuadra ? colors.successText : colors.textSecondary,
      flexShrink: 1,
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
      <ClockGlyph color={tint} />
      <View style={styles.text}>
        <Text style={styles.title} maxFontSizeMultiplier={fontScaleCap.display}>
          {t.examMode.title}
        </Text>
        <Text style={styles.line}>{t.examMode.line}</Text>
        <View style={styles.statusRow}>
          {outdated && <OutdatedGlyph color={colors.textMuted} size={iconSize.outdatedCard} />}
          <Text style={styles.status} maxFontSizeMultiplier={fontScaleCap.display}>
            {status.text}
          </Text>
          {outdated && <Text style={styles.status}>{t.common.outdated}</Text>}
        </View>
      </View>
      <ChevronGlyph color={colors.textMuted} />
    </Pressable>
  );
}
