import { RetryGlyph } from '@/components/ActionGlyphs';
import { PhotoCredits } from '@/components/PhotoCredits';
import { useT } from '@/i18n/useT';
import { riseIn } from '@/lib/entering';
import type { PhotoCreditRow } from '@/lib/photos';
import {
  borderWidths,
  fontScaleCap,
  opacity,
  resultsTimeline,
  sizes,
  spacing,
  spotlightMotion,
  typography,
} from '@/theme/tokens';
import { useThemeColors } from '@/theme/useTheme';
import type { Ref } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewInstance } from 'react-native';
import Animated from 'react-native-reanimated';

/** An action: its capture id and what a tap does. */
interface Action {
  testID: string;
  onPress: () => void;
}

// The foot of both Results screens: the main button, then Study this squad with
// the retry icon beside it when the main button is not a retry, then the photo
// credits. They rise one after another from `at`, `actionsStagger` apart.
export function ResultsActions({
  ref,
  primary,
  study,
  retry,
  credits,
  onCreditsOpenChange,
  at,
  settled,
}: {
  /** The buttons, without the credits: How to play's target. */
  ref?: Ref<ViewInstance>;
  primary: Action & { label: string };
  study: Action;
  /** The icon beside Study; `label` is what a screen reader says. */
  retry: (Action & { label: string }) | null;
  credits: PhotoCreditRow[];
  onCreditsOpenChange: (open: boolean) => void;
  at: number;
  settled: boolean;
}) {
  const colors = useThemeColors();
  const t = useT();
  const styles = StyleSheet.create({
    actions: { paddingHorizontal: spacing.lg, gap: spacing.sm },
    buttons: { gap: spacing.sm },
    cta: {
      minHeight: sizes.cta.normal,
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.md,
      borderRadius: sizes.cta.normal / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.ctaBg,
    },
    ctaText: { ...typography.ctaLabel, color: colors.ctaText, textAlign: 'center' },
    row: { flexDirection: 'row', gap: spacing.sm },
    outline: {
      flex: 1,
      minHeight: sizes.cta.compact,
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.md,
      borderRadius: sizes.cta.compact / 2,
      borderWidth: borderWidths.thick,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    outlineText: { ...typography.ctaLabel, color: colors.textPrimary, textAlign: 'center' },
    retry: {
      width: sizes.cta.compact,
      height: sizes.cta.compact,
      borderRadius: sizes.cta.compact / 2,
      borderWidth: borderWidths.thick,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
  const rise = (k: number) =>
    riseIn(
      settled,
      spotlightMotion.numberRise,
      resultsTimeline.rise,
      at + k * resultsTimeline.actionsStagger,
    );

  return (
    <View style={styles.actions}>
      <View ref={ref} collapsable={false} style={styles.buttons}>
        <Animated.View entering={rise(0)}>
          <Pressable
            testID={primary.testID}
            onPress={primary.onPress}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cta, pressed && { opacity: opacity.settled }]}
          >
            <Text style={styles.ctaText} maxFontSizeMultiplier={fontScaleCap.button}>
              {primary.label}
            </Text>
          </Pressable>
        </Animated.View>
        <Animated.View entering={rise(1)} style={styles.row}>
          <Pressable
            testID={study.testID}
            onPress={study.onPress}
            accessibilityRole="button"
            style={({ pressed }) => [styles.outline, pressed && { opacity: opacity.settled }]}
          >
            <Text style={styles.outlineText} maxFontSizeMultiplier={fontScaleCap.button}>
              {t.results.studySquad}
            </Text>
          </Pressable>
          {retry ? (
            <Pressable
              testID={retry.testID}
              onPress={retry.onPress}
              accessibilityRole="button"
              accessibilityLabel={retry.label}
              style={({ pressed }) => [styles.retry, pressed && { opacity: opacity.settled }]}
            >
              <RetryGlyph color={colors.textPrimary} />
            </Pressable>
          ) : null}
        </Animated.View>
      </View>
      <Animated.View entering={rise(2)}>
        <PhotoCredits rows={credits} onOpenChange={onCreditsOpenChange} />
      </Animated.View>
    </View>
  );
}
