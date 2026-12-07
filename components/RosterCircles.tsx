import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { popIn, riseIn } from '@/lib/entering';
import { photoFor } from '@/lib/photos';
import { getPlayer } from '@/lib/squads';
import { bannerBands, stageVeil } from '@/lib/stageView';
import type { QuestionResult } from '@/stores/session';
import {
  borderWidths,
  durations,
  fontScaleCap,
  resultsTimeline,
  sizes,
  spacing,
  spotlightMotion,
  stage,
  typography,
} from '@/theme/tokens';
import { useThemeColors, useThemeName } from '@/theme/useTheme';
import type { TeamMarker } from '@/types/squad';

// Five circles to a row on a 10/10.
const ROSTER_COLUMNS = 5;

// A flawless round: its players in circles, five to a row, each popping in from
// `at`, `circleStagger` apart, under a label that rises at `label.at`. A circle
// is the player's photo over the team's bands and shirt number, so a photo that
// is loading, failed or offline (spec §13) leaves the bands and number. Settled
// (a skipped or unplayed celebration), they are all there at once. Shared by
// both Results screens (spec 2026-12-07 §5).
export function RosterCircles({
  results,
  marker,
  label,
  at,
  settled,
}: {
  results: readonly QuestionResult[];
  marker: TeamMarker;
  /** "ALL 10 · NOTHING MISSED": `t.results.nothingMissed(results.length)`. */
  label: { text: string; at: number };
  /** When the first circle pops in; the rest `circleStagger` apart. */
  at: number;
  settled: boolean;
}) {
  const colors = useThemeColors();
  const styles = StyleSheet.create({
    section: { paddingTop: spacing.xl, paddingHorizontal: spacing.lg, gap: spacing.sm },
    label: { ...typography.captionEyebrow, color: colors.successText },
    grid: { gap: spacing.sm },
    row: { flexDirection: 'row', gap: spacing.xs },
    cell: { flex: 1, minWidth: 0, alignItems: 'center', gap: spacing.xxs },
    name: { ...typography.rosterName, color: colors.textSecondary },
  });
  const rows: (QuestionResult | null)[][] = [];
  for (let i = 0; i < results.length; i += ROSTER_COLUMNS) {
    const row: (QuestionResult | null)[] = results.slice(i, i + ROSTER_COLUMNS);
    // Pad a short last row, so its circles stay in their columns.
    while (row.length < ROSTER_COLUMNS) row.push(null);
    rows.push(row);
  }

  return (
    <View style={styles.section}>
      <Animated.View
        entering={riseIn(settled, spotlightMotion.rise, resultsTimeline.rise, label.at)}
      >
        <Text style={styles.label}>{label.text}</Text>
      </Animated.View>
      <View style={styles.grid}>
        {rows.map((row, r) => (
          <View key={r} style={styles.row}>
            {row.map((result, c) => {
              if (!result) return <View key={c} style={styles.cell} />;
              const i = r * ROSTER_COLUMNS + c;
              const { playerId, playerName, memberNo } = result.question;
              return (
                <Animated.View
                  key={playerId}
                  entering={popIn(
                    settled,
                    spotlightMotion.rosterInScale,
                    resultsTimeline.rise,
                    at + i * resultsTimeline.circleStagger,
                  )}
                  style={styles.cell}
                  accessible
                  accessibilityLabel={`${memberNo}, ${playerName}`}
                >
                  <RosterCircle
                    shirtNumber={memberNo}
                    photoUrl={photoFor(getPlayer(playerId))?.url ?? null}
                    marker={marker}
                  />
                  <Text
                    style={styles.name}
                    numberOfLines={1}
                    maxFontSizeMultiplier={fontScaleCap.display}
                  >
                    {shortName(playerName)}
                  </Text>
                </Animated.View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

function RosterCircle({
  shirtNumber,
  photoUrl,
  marker,
}: {
  shirtNumber: number;
  photoUrl: string | null;
  marker: TeamMarker;
}) {
  const colors = useThemeColors();
  const themeName = useThemeName();
  const bands = bannerBands(marker);
  const size = sizes.rosterAvatar;
  const styles = StyleSheet.create({
    circle: {
      width: size,
      height: size,
      borderRadius: size / 2,
      borderWidth: borderWidths.emphasis,
      borderColor: colors.success,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    bands: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
    veil: {
      ...StyleSheet.absoluteFill,
      backgroundColor: colors.veilInk,
      opacity: stageVeil(bands, themeName),
    },
    number: { ...typography.badgeNumber, color: colors.onPhoto },
  });

  return (
    <View style={styles.circle}>
      <View style={styles.bands}>
        {bands.map((band, i) => (
          <View key={i} style={{ flex: band.weight, backgroundColor: band.color }} />
        ))}
      </View>
      <View style={styles.veil} />
      <Text style={styles.number} maxFontSizeMultiplier={fontScaleCap.display}>
        {shirtNumber}
      </Text>
      {photoUrl ? (
        <Image
          key={photoUrl}
          recyclingKey={photoUrl}
          source={{ uri: photoUrl }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          contentPosition={stage.focal}
          transition={durations.reveal}
          cachePolicy="disk"
        />
      ) : null}
    </View>
  );
}

/** The name under a circle: its last word ("Ferran Torres" → "Torres"). */
function shortName(name: string): string {
  const words = name.trim().split(/\s+/);
  return words[words.length - 1] ?? name;
}
