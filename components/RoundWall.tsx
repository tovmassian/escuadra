import { useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Text as SvgText } from 'react-native-svg';
import { slideIn } from '@/lib/entering';
import { numberWidth, roundWallLayout } from '@/lib/numberWall';
import { roundWall, typography } from '@/theme/tokens';
import { useThemeColors, useThemeName } from '@/theme/useTheme';

// SVG paint values, not text: kept out of the JSX for the hard-coded-string lint.
const NO_PAINT = 'none';

// A flawless round's shirt numbers behind its score (spec 2026-12-07 §4): rows
// of outlined numbers in `success`, drawn as Home's wall draws them (one small
// SVG per number), sliding in from alternate sides once at `at`, then standing
// still. Decorative: hidden from screen readers and from touches. Settled, it
// is drawn in place.
export function RoundWall({
  numbers,
  at,
  settled,
}: {
  numbers: readonly number[];
  at: number;
  settled: boolean;
}) {
  const { width } = useWindowDimensions();
  const colors = useThemeColors();
  const themeName = useThemeName();
  const rows = useMemo(() => roundWallLayout(numbers, width), [numbers, width]);
  const height = roundWall.rows * roundWall.rowHeight + (roundWall.rows - 1) * roundWall.rowGap;

  return (
    <View
      style={[styles.wall, { height, opacity: roundWall.opacity[themeName] }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
    >
      {rows.map((row, r) => (
        <Animated.View
          key={r}
          entering={slideIn(
            settled,
            row.from === 'left' ? -roundWall.slide : roundWall.slide,
            roundWall.rise,
            at,
          )}
          style={{ width, height: roundWall.rowHeight }}
        >
          {row.items.map((item) => (
            <Svg
              key={item.x}
              width={numberWidth(item.n, roundWall.fontSize, 0) + 2 * roundWall.stroke}
              height={roundWall.rowHeight}
              style={[styles.number, { left: item.x }]}
            >
              <SvgText
                x={roundWall.stroke}
                y={roundWall.baseline}
                fontFamily={typography.shirtNumber.fontFamily}
                fontSize={roundWall.fontSize}
                fill={NO_PAINT}
                stroke={colors.success}
                strokeWidth={roundWall.stroke}
              >
                {String(item.n)}
              </SvgText>
            </Svg>
          ))}
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wall: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: roundWall.top,
    overflow: 'hidden',
    pointerEvents: 'none',
    gap: roundWall.rowGap,
  },
  number: { position: 'absolute', top: 0 },
});
