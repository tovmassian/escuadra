import { useT } from '@/i18n/useT';
import { stampText, stampWord, type Stamp } from '@/lib/resultsView';
import { fontScaleCap, sizes, stampMotion, typography, type Palette } from '@/theme/tokens';
import { useThemeColors } from '@/theme/useTheme';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

// The exam's rubber stamp (spec 2026-12-07 §1, The stamp): a tilted border with
// a drawn rectangle inside it and the word in capitals, Failed in `error`, Passed
// in `accentLine`, Excellent in `success`. Only the exam is stamped; a level
// keeps its corner. Results hangs it over the score's "/N" (`ResultScore`),
// landing at its beat, and the share picture draws it there at rest, in the
// dark palette and at the card's scale (`ShareCard`); Difficulty's Exam mode
// row hangs the best's over that best, small and faint, grey once the best is
// outdated (`ExamModeRow`). Each hangs it with `StampOver`. A word never breaks: a
// phrase breaks between words, and a longer word sets smaller (`stampText`).
// Decorative to a screen reader, since the score's label speaks the word.
export function ExamStamp({
  stamp,
  palette,
  tone,
  scale = 1,
  landAt,
  settled,
  allowFontScaling = true,
}: {
  stamp: Stamp;
  /** Draws in this palette rather than the active theme's. */
  palette?: Palette;
  /** Draws in this colour rather than its word's: an outdated best's grey. */
  tone?: string;
  /** Every metric times this: the share picture's size. */
  scale?: number;
  /** When it starts to land, in ms; null at rest. */
  landAt: number | null;
  settled: boolean;
  /** False where the bounds are fixed (the share picture), as its text is. */
  allowFontScaling?: boolean;
}) {
  const themed = useThemeColors();
  const colors = palette ?? themed;
  const t = useT();
  const tones: Record<Stamp, string> = {
    failed: colors.error,
    passed: colors.accentLine,
    excellent: colors.success,
  };
  const color = tone ?? tones[stamp];
  const { text, fit } = stampText(stampWord(stamp, t), sizes.stamp.maxLetters);

  // 0 before it lands, 1 at rest: at rest from the first frame when settled,
  // never at opacity 0 (Android can lose a reduced animation's frame, #231).
  const land = useSharedValue(settled || landAt === null ? 1 : 0);
  useEffect(() => {
    if (settled || landAt === null) return;
    land.value = withDelay(
      landAt,
      withTiming(1, { duration: stampMotion.duration, easing: Easing.out(Easing.quad) }),
    );
    return () => cancelAnimation(land);
    // Once, on mount: a skip re-keys the screen, which mounts it settled.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const rotate = `${sizes.stamp.rotate}deg`;
  const from = stampMotion.fromScale;
  const landStyle = useAnimatedStyle(() => ({
    opacity: land.value,
    transform: [{ rotate }, { scale: from + (1 - from) * land.value }],
  }));

  const box = sizes.stamp;
  const type = typography.stamp;
  const styles = StyleSheet.create({
    outer: {
      borderWidth: box.border * scale,
      borderRadius: box.radius * scale,
      borderColor: color,
      padding: box.inset * scale,
    },
    inner: {
      borderWidth: box.innerBorder * scale,
      borderRadius: box.innerRadius * scale,
      borderColor: color,
      paddingHorizontal: box.padX * scale,
      paddingVertical: box.padY * scale,
    },
    word: {
      ...type,
      fontSize: type.fontSize * scale * fit,
      lineHeight: type.lineHeight * scale * fit,
      letterSpacing: type.letterSpacing * scale * fit,
      color,
    },
  });

  return (
    <Animated.View
      style={[styles.outer, landStyle]}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.inner}>
        <Text
          style={styles.word}
          allowFontScaling={allowFontScaling}
          maxFontSizeMultiplier={fontScaleCap.display}
        >
          {text}
        </Text>
      </View>
    </Animated.View>
  );
}
