import { StyleSheet, Text, View } from 'react-native';
import { EscuadraMark } from '@/components/EscuadraMark';
import { useLanguage, useT } from '@/i18n/useT';
import { examRightLine } from '@/lib/examResultsView';
import type { QuestionResult } from '@/stores/session';
import { borderWidths, fontScaleCap, iconSize, sizes, spacing, typography } from '@/theme/tokens';
import { useThemeColors } from '@/theme/useTheme';

// A right player on the exam's Results (spec 2026-12-07 §10 proposal 7): the
// shirt number, the name, "MF · Barcelona", and the answer tiles' right mark.
// A hairline above every row but the first. One screen-reader stop.
export function ExamRightRow({ result, first }: { result: QuestionResult; first: boolean }) {
  const colors = useThemeColors();
  const t = useT();
  const language = useLanguage();
  const line = examRightLine(result, language, t);
  const { question } = result;
  const styles = StyleSheet.create({
    row: {
      minHeight: sizes.examRightRow,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      borderTopWidth: first ? borderWidths.none : borderWidths.hairline,
      borderTopColor: colors.hairline,
    },
    number: { ...typography.examRowNumber, width: sizes.examRowNumber, color: colors.textPrimary },
    text: { flex: 1, minWidth: 0 },
    name: { ...typography.examRowName, color: colors.textPrimary },
    line: { ...typography.secondarySmall, color: colors.textSecondary },
  });

  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`${question.memberNo}, ${question.playerName}, ${line.spoken}, ${t.round.correct}`}
    >
      <Text style={styles.number} maxFontSizeMultiplier={fontScaleCap.display}>
        {question.memberNo}
      </Text>
      <View style={styles.text}>
        <Text style={styles.name}>{question.playerName}</Text>
        <Text style={styles.line}>{line.text}</Text>
      </View>
      <EscuadraMark size={iconSize.markLarge} color={colors.success} />
    </View>
  );
}
