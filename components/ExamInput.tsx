import { useEffect, useMemo, useRef, useState, type Ref } from 'react';
import {
  AccessibilityInfo,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
  type ViewInstance,
} from 'react-native';
import { Flag } from './Flag';
import { useT } from '@/i18n/useT';
import { matchSplit, pressIgnored, type ExamChoice } from '@/lib/examView';
import { flagFor } from '@/lib/flags';
import { feedback } from '@/lib/haptics';
import type { QuestionPart } from '@/lib/questionEngine';
import { positionCode, positionLabel } from '@/lib/roundView';
import { MIN_QUERY, queryLength, suggest } from '@/lib/suggest';
import {
  borderWidths,
  fontScaleCap,
  opacity,
  radii,
  sizes,
  spacing,
  typography,
} from '@/theme/tokens';
import { useThemeColors } from '@/theme/useTheme';
import type { Position } from '@/types/squad';

/**
 * The keyboard during the position part (spec 2026-12-07 §10, proposal 3): the
 * one decision left open. `'up'`: it stays up, the field reads "Pick a position
 * below" and ignores typing (as drawn). `'down'`: it drops for the chips and
 * comes back for the club or nationality. The owner tries both on a local build
 * (Task 20), then the losing branch is deleted, with this switch.
 */
export const POSITION_KEYBOARD: 'up' | 'down' = 'up';

const POSITIONS: readonly Position[] = ['GK', 'DF', 'MF', 'FW'];

// Exam mode's input (spec 2026-12-07 §1, Answering): the field with Don't know
// beside it, and under it the list of up to 5 suggestions or the four position
// chips, all above the keyboard. A tap on a suggestion answers; Return answers
// only when exactly one is shown. Every answer gives the same neutral tap,
// right or wrong. The field stays mounted from part to part and player to
// player, so the keyboard stays up. Drawn as the Exam boards draw it: one card
// of rows with the typed letters in bold, a dashed note where the list goes.
export function ExamInput({
  ref,
  part,
  choices,
  heading,
  partKey,
  active,
  onAnswer,
}: {
  /** The field and list together: the exam's tip rings them. */
  ref?: Ref<ViewInstance>;
  part: QuestionPart;
  /** `examChoices(part, language)`; positions are chips and ignore it. */
  choices: readonly ExamChoice[];
  /** The part asked, which labels the field for a screen reader. */
  heading: string;
  /** Changes with each part: the text clears. */
  partKey: string;
  /** False while a tip covers the screen: the field takes no focus, so the
   *  keyboard stays down, and takes it when this turns true. */
  active: boolean;
  /** An option's index in `part.options`, or null for Don't know. */
  onAnswer: (index: number | null) => void;
}) {
  const colors = useThemeColors();
  const t = useT();
  const field = useRef<TextInputInstance>(null);
  // The text belongs to the part it was typed for, so a new part starts empty
  // without an effect clearing it a render late.
  const [typed, setTyped] = useState({ partKey, text: '' });
  const text = typed.partKey === partKey ? typed.text : '';
  const setText = (next: string) => setTyped({ partKey, text: next });
  const position = part.kind === 'position';
  const typing = !position;

  useEffect(() => {
    if (!active) return;
    if (position && POSITION_KEYBOARD === 'down') Keyboard.dismiss();
    else field.current?.focus();
  }, [partKey, position, active]);

  // When this part appeared: a press just after is a double tap on the answer
  // before it, whose row sits over this part's chips (`pressIgnored`).
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = Date.now();
  }, [partKey]);

  const shown = useMemo(
    () => (typing ? suggest(text, choices, (c) => c.label) : []),
    [typing, text, choices],
  );
  const enough = queryLength(text) >= MIN_QUERY;

  // The number of suggestions, announced as it changes (spec §5, Screen readers).
  useEffect(() => {
    if (typing && enough)
      AccessibilityInfo.announceForAccessibility(t.exam.suggestionsSpoken(shown.length));
  }, [typing, enough, shown.length, t]);

  const answer = (index: number | null) => {
    if (pressIgnored(Date.now(), shownAt.current)) return;
    feedback('tap');
    onAnswer(index);
  };

  const placeholder =
    part.kind === 'name'
      ? t.exam.placeholder.name
      : part.kind === 'club'
        ? t.exam.placeholder.club
        : part.kind === 'nationality'
          ? t.exam.placeholder.nationality
          : t.exam.placeholder.position;
  const noMatch =
    part.kind === 'club'
      ? t.exam.noMatch.club(text.trim())
      : part.kind === 'nationality'
        ? t.exam.noMatch.nationality(text.trim())
        : t.exam.noMatch.name(text.trim());

  const styles = StyleSheet.create({
    root: { gap: spacing.xs },
    fieldRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    // The line is the accent while the field takes typing, and quiet while the
    // chips are the answer (the position board).
    field: {
      ...typography.body,
      flex: 1,
      // On web the browser input refuses to shrink below its natural width, which
      // pushed Don't know past the margin; the board's input has `min-width: 0`.
      minWidth: 0,
      minHeight: sizes.searchField,
      paddingHorizontal: spacing.lg,
      borderRadius: radii.pill,
      borderWidth: borderWidths.thick,
      borderColor: typing ? colors.accentLine : colors.border,
      backgroundColor: colors.surface,
      color: colors.textPrimary,
      // The browser's focus ring hid the accent line: zero width alone leaves Chrome's
      // `outline-style: auto` ring, which ignores width, so the style goes solid too.
      outlineWidth: borderWidths.none,
      outlineStyle: 'solid',
    },
    dontKnow: {
      minHeight: sizes.searchField,
      paddingHorizontal: spacing.md,
      borderRadius: radii.pill,
      borderWidth: borderWidths.thick,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dontKnowLabel: { ...typography.cardName, color: colors.textPrimary },
    list: {
      borderRadius: radii.card,
      borderWidth: borderWidths.hairline,
      borderColor: colors.hairline,
      backgroundColor: colors.surface,
      overflow: 'hidden',
    },
    row: {
      minHeight: sizes.examRow,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.md + spacing.nudge,
    },
    rowSeparated: { borderTopWidth: borderWidths.hairline, borderTopColor: colors.hairline },
    rowLabel: { ...typography.examRow, color: colors.textSecondary, flexShrink: 1 },
    rowHit: { ...typography.bodyStrong, color: colors.textPrimary },
    note: {
      gap: spacing.xxs,
      paddingVertical: spacing.md + spacing.nudge,
      paddingHorizontal: spacing.lg,
      borderRadius: radii.card,
      borderWidth: borderWidths.thick,
      borderStyle: 'dashed',
      borderColor: colors.border,
    },
    noteTitle: { ...typography.teamName, color: colors.textPrimary },
    noteLine: { ...typography.homeHint, color: colors.textSecondary },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
    chip: {
      flexBasis: '48%',
      flexGrow: 1,
      minHeight: sizes.examPositionChip,
      gap: spacing.nudge,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radii.card,
      borderWidth: borderWidths.thick,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    chipCode: { ...typography.examPositionCode, color: colors.textPrimary },
    chipWord: { ...typography.secondarySmall, color: colors.textSecondary },
  });

  return (
    <View ref={ref} collapsable={false} style={styles.root}>
      <View style={styles.fieldRow}>
        <TextInput
          ref={field}
          testID="exam-field"
          value={typing ? text : ''}
          onChangeText={typing ? setText : undefined}
          editable={typing || POSITION_KEYBOARD === 'up'}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          accessibilityLabel={heading}
          // While the chips are the answer the field only holds the keyboard up, so a
          // screen reader must not offer it for typing. iOS marks it disabled. Android
          // hides it instead: there `accessibilityState.disabled` calls `setEnabled(false)`,
          // as `editable={false}` does, and the keyboard drops, which spoils
          // `POSITION_KEYBOARD = 'up'`. Never put `disabled` back for Android.
          accessibilityState={Platform.OS === 'ios' ? { disabled: !typing } : undefined}
          importantForAccessibility={typing ? 'auto' : 'no-hide-descendants'}
          autoFocus={active}
          autoCorrect={false}
          autoCapitalize="none"
          spellCheck={false}
          autoComplete="off"
          textContentType="none"
          importantForAutofill="no"
          returnKeyType="done"
          submitBehavior="submit"
          onSubmitEditing={() => {
            const only = shown.length === 1 ? shown[0] : undefined;
            if (only) answer(only.index);
          }}
          maxFontSizeMultiplier={fontScaleCap.display}
          style={styles.field}
        />
        <Pressable
          testID="exam-dont-know"
          onPress={() => answer(null)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.dontKnow, pressed && { opacity: opacity.settled }]}
        >
          <Text style={styles.dontKnowLabel} maxFontSizeMultiplier={fontScaleCap.display}>
            {t.exam.dontKnow}
          </Text>
        </Pressable>
      </View>

      {position ? (
        <View style={styles.chips}>
          {POSITIONS.map((p) => {
            const index = part.options.indexOf(p);
            return (
              <Pressable
                key={p}
                testID={`exam-position-${p}`}
                onPress={() => answer(index)}
                accessibilityRole="button"
                accessibilityLabel={positionLabel(p, t)}
                style={({ pressed }) => [styles.chip, pressed && { opacity: opacity.settled }]}
              >
                <Text style={styles.chipCode} maxFontSizeMultiplier={fontScaleCap.display}>
                  {positionCode(p, t)}
                </Text>
                <Text style={styles.chipWord} maxFontSizeMultiplier={fontScaleCap.display}>
                  {positionLabel(p, t)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : !enough ? (
        <View style={styles.note}>
          <Text style={styles.noteTitle} maxFontSizeMultiplier={fontScaleCap.display}>
            {t.exam.typeTwo}
          </Text>
        </View>
      ) : shown.length === 0 ? (
        <View style={styles.note}>
          <Text style={styles.noteTitle} maxFontSizeMultiplier={fontScaleCap.display}>
            {noMatch}
          </Text>
          <Text style={styles.noteLine} maxFontSizeMultiplier={fontScaleCap.display}>
            {t.exam.noMatchHint}
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {shown.map((choice, i) => {
            const value = part.options[choice.index];
            const flag = part.kind === 'nationality' && value !== undefined ? flagFor(value) : null;
            const [before, hit, after] = matchSplit(choice.label, text);
            return (
              <Pressable
                key={choice.index}
                testID={`exam-suggestion-${choice.index}`}
                onPress={() => answer(choice.index)}
                accessibilityRole="button"
                accessibilityLabel={choice.label}
                style={({ pressed }) => [
                  styles.row,
                  i > 0 && styles.rowSeparated,
                  pressed && { opacity: opacity.settled },
                ]}
              >
                {flag ? <Flag code={flag} size="marker" label={choice.label} /> : null}
                <Text
                  style={styles.rowLabel}
                  numberOfLines={1}
                  maxFontSizeMultiplier={fontScaleCap.display}
                >
                  {before}
                  <Text style={styles.rowHit}>{hit}</Text>
                  {after}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}
