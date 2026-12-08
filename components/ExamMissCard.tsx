import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { useLanguage, useT } from '@/i18n/useT';
import { examPartRows } from '@/lib/examResultsView';
import { bannerBands, stageVeil, withAlpha } from '@/lib/stageView';
import type { QuestionResult } from '@/stores/session';
import {
  borderWidths,
  cardNumberBacking,
  durations,
  fontScaleCap,
  radii,
  sizes,
  spacing,
  stage,
  typography,
} from '@/theme/tokens';
import { useThemeColors, useThemeName } from '@/theme/useTheme';
import type { PhotoCredit, TeamMarker } from '@/types/squad';

// A missed player on the exam's Results (spec 2026-12-07 §10 proposal 7): the
// photo over the team's bands with the shirt number, the name, and one row per
// part: the right answer, then what was given in the error colour. The photo
// is credited under "Photo credits · N". One screen-reader stop.
export function ExamMissCard({
  result,
  photo,
  marker,
}: {
  result: QuestionResult;
  photo: PhotoCredit | null;
  marker: TeamMarker;
}) {
  const colors = useThemeColors();
  const themeName = useThemeName();
  const t = useT();
  const language = useLanguage();
  const rows = examPartRows(result, language, t);
  const bands = bannerBands(marker);
  const { question } = result;
  // The number's backing holds to its foot, then fades, as a player card's does.
  const numberTop = spacing.xxs + spacing.nudge;
  const numberFoot = numberTop + typography.examCardNumber.lineHeight;
  const backingHeight = numberFoot + cardNumberBacking.fade;
  const backing = withAlpha(colors.veilInk, cardNumberBacking.alpha);
  const styles = StyleSheet.create({
    card: {
      flexDirection: 'row',
      gap: spacing.sm + spacing.nudge,
      padding: spacing.sm,
      borderRadius: radii.card,
      borderWidth: borderWidths.hairline,
      borderColor: colors.hairline,
      backgroundColor: colors.surface,
    },
    photo: {
      ...sizes.examCardPhoto,
      borderRadius: radii.md,
      overflow: 'hidden',
      backgroundColor: colors.tile,
    },
    bands: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
    veil: {
      ...StyleSheet.absoluteFill,
      backgroundColor: colors.veilInk,
      opacity: stageVeil(bands, themeName),
    },
    backing: { position: 'absolute', top: 0, left: 0, right: 0, height: backingHeight },
    number: {
      ...typography.examCardNumber,
      position: 'absolute',
      left: spacing.xs,
      top: numberTop,
      color: colors.onPhoto,
    },
    body: { flex: 1, minWidth: 0, gap: spacing.xxs + spacing.nudge, paddingTop: spacing.nudge },
    name: { ...typography.examCardName, color: colors.textPrimary },
    row: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
    label: { ...typography.examPartLabel, width: sizes.examPartLabel, color: colors.textMuted },
    values: {
      flex: 1,
      minWidth: 0,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'baseline',
      columnGap: spacing.xs,
    },
    value: { ...typography.examPartValue },
    note: { ...typography.examPartValue, color: colors.stageErrorText },
  });

  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={[
        `${question.memberNo}, ${question.playerName}`,
        ...rows.map((r) => r.spoken),
      ].join('. ')}
    >
      <View style={styles.photo}>
        <View style={styles.bands}>
          {bands.map((band, i) => (
            <View key={i} style={{ flex: band.weight, backgroundColor: band.color }} />
          ))}
        </View>
        <View style={styles.veil} />
        {photo ? (
          <Image
            key={photo.url}
            recyclingKey={photo.url}
            source={{ uri: photo.url }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            contentPosition={stage.focal}
            transition={durations.reveal}
            cachePolicy="disk"
          />
        ) : null}
        <LinearGradient
          colors={[backing, backing, withAlpha(colors.veilInk, 0)]}
          locations={[0, numberFoot / backingHeight, 1]}
          style={styles.backing}
          pointerEvents="none"
        />
        <Text style={styles.number} maxFontSizeMultiplier={fontScaleCap.display}>
          {question.memberNo}
        </Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.name}>{question.playerName}</Text>
        {rows.map((row) => (
          <View key={row.key} style={styles.row}>
            <Text style={styles.label} maxFontSizeMultiplier={fontScaleCap.display}>
              {t.slotCodes[row.key]}
            </Text>
            <View style={styles.values}>
              {row.value === '' ? null : (
                <Text
                  style={[
                    styles.value,
                    {
                      color:
                        row.state === 'right' || row.state === 'notAsked'
                          ? colors.textSecondary
                          : colors.textPrimary,
                    },
                  ]}
                >
                  {row.value}
                </Text>
              )}
              {row.note === null ? null : <Text style={styles.note}>{row.note}</Text>}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
