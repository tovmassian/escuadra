import { CloseGlyph, ShareGlyph } from '@/components/ActionGlyphs';
import type { TitleFocus } from '@/hooks/useTitleFocus';
import { useT } from '@/i18n/useT';
import { borderWidths, fontScaleCap, opacity, sizes, spacing, typography } from '@/theme/tokens';
import { useThemeColors } from '@/theme/useTheme';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/** A top-bar button: its capture id and what a tap does. */
interface BarButton {
  testID: string;
  onPress: () => void;
}

// Results' top bar, on both screens: the X (to choose a different team), the
// team and the level or mode, and the level's Share. Sharing is not a next step
// in the study loop, so it sits here, apart from the actions. Without Share, a
// blank the X's width keeps the context line centred.
export function ResultsTopBar({
  context,
  close,
  share,
  chrome,
}: {
  context: string;
  close: BarButton;
  share: BarButton | null;
  /** `useTitleFocus`'s, so the title is the screen reader's first stop. */
  chrome: TitleFocus['chrome'];
}) {
  const colors = useThemeColors();
  const t = useT();
  const styles = StyleSheet.create({
    topBar: {
      height: sizes.topBar.height,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.xs,
    },
    close: {
      width: sizes.minTapTarget,
      height: sizes.minTapTarget,
      alignItems: 'center',
      justifyContent: 'center',
    },
    context: {
      ...typography.rowTitle,
      flex: 1,
      minWidth: 0,
      textAlign: 'center',
      color: colors.textSecondary,
    },
    share: {
      width: sizes.minTapTarget,
      height: sizes.minTapTarget,
      borderRadius: sizes.minTapTarget / 2,
      borderWidth: borderWidths.thick,
      borderColor: colors.border,
      backgroundColor: colors.tile,
      alignItems: 'center',
      justifyContent: 'center',
    },
    balance: { width: sizes.minTapTarget },
  });

  return (
    <View style={styles.topBar} {...chrome}>
      <Pressable
        testID={close.testID}
        onPress={close.onPress}
        accessibilityRole="button"
        accessibilityLabel={t.results.close}
        style={({ pressed }) => [styles.close, pressed && { opacity: opacity.settled }]}
      >
        <CloseGlyph color={colors.textSecondary} />
      </Pressable>
      <Text style={styles.context} numberOfLines={1} maxFontSizeMultiplier={fontScaleCap.display}>
        {context}
      </Text>
      {share ? (
        <Pressable
          testID={share.testID}
          onPress={share.onPress}
          accessibilityRole="button"
          accessibilityLabel={t.share.title}
          style={({ pressed }) => [styles.share, pressed && { opacity: opacity.settled }]}
        >
          <ShareGlyph color={colors.textPrimary} />
        </Pressable>
      ) : (
        <View style={styles.balance} />
      )}
    </View>
  );
}
