import { CloseGlyph, RetryGlyph } from '@/components/ActionGlyphs';
import { ExamMissCard } from '@/components/ExamMissCard';
import { ExamRightRow } from '@/components/ExamRightRow';
import { PhotoCredits } from '@/components/PhotoCredits';
import { ResultScore } from '@/components/ResultScore';
import { RosterCircles } from '@/components/RosterCircles';
import { RoundStrip } from '@/components/RoundStrip';
import { RoundWall } from '@/components/RoundWall';
import { TimeBox } from '@/components/TimeBox';
import { useCelebration } from '@/hooks/useCelebration';
import { useTitleFocus } from '@/hooks/useTitleFocus';
import { squadDisplayName } from '@/i18n/displayNames';
import { A_LA_ESCUADRA_TITLE } from '@/i18n/names';
import { useLanguage, useT } from '@/i18n/useT';
import { riseIn, slideIn } from '@/lib/entering';
import { examGroups } from '@/lib/examResultsView';
import { photoCreditRows, photoFor } from '@/lib/photos';
import { isFlawless, timeBox, type ResultTier } from '@/lib/resultsView';
import { getExamPools, getPlayer, getRoster, getSquad } from '@/lib/squads';
import { askForReview } from '@/lib/storeReview';
import { track } from '@/lib/telemetry';
import { selectScore, useSession } from '@/stores/session';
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
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type TextInstance } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Exam mode's Results (spec 2026-12-07 §1, The reveal; canvas proposals 7 and
// 11): the score, the title, the time box, one strip segment per player, the
// misses as cards with every part, the right players as rows, then the actions
// and the photo credits. A flawless exam is a la escuadra: the levels'
// celebration, timed for its length, with the wall and the circles in place of
// the lists. Any other exam takes the fail tier's look: the levels' pass mark
// does not apply to an exam. No Share in this version.
export default function ExamResults() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const t = useT();
  const language = useLanguage();
  const { squadId } = useLocalSearchParams<{ squadId: string }>();
  // Read once, as the level Results does: Retake changes the session while
  // this screen animates out.
  const [round] = useState(() => {
    const { squadId, level, results, earlierRounds, activeMs, previousBest } =
      useSession.getState();
    return { squadId, level, results, earlierRounds, activeMs, previousBest };
  });
  const squad = getSquad(squadId);
  const score = selectScore(round.results);
  const tier: ResultTier = isFlawless(score.correct, score.attempted) ? 'excellent' : 'fail';
  const flawless = tier === 'excellent';
  const celebration = useCelebration(
    tier,
    round.results.length,
    t.common.scoreSpoken(score.correct, score.attempted),
  );
  const { beats } = celebration;
  // The photo-credits sheet, and a credit's in-app browser opened from it.
  const [crediting, setCrediting] = useState(false);
  const titleRef = useRef<TextInstance>(null);
  const titleFocus = useTitleFocus(titleRef, true);
  // Set once a new exam starts, so a second tap before Results leaves starts
  // no second one.
  const leaving = useRef(false);
  const current = !!squad && round.squadId === squadId && round.level === 'exam';

  // The rating prompt, as on a level's Results (#57): after a flawless exam,
  // once the celebration is over and while nothing covers the screen.
  const earlierRounds = round.earlierRounds;
  useFocusEffect(
    useCallback(() => {
      if (!flawless || !current || !celebration.celebrated || crediting) return;
      let shown = true;
      const timer = setTimeout(
        () => askForReview({ flawless, earlierRounds }, () => shown),
        resultsTimeline.reviewPromptAfter,
      );
      return () => {
        shown = false;
        clearTimeout(timer);
      };
    }, [flawless, current, celebration.celebrated, earlierRounds, crediting]),
  );

  const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    content: { flexGrow: 1, paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg },
    frame: { flexGrow: 1 },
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
    // Balances the close button, so the context line is centred: no Share here.
    balance: { width: sizes.minTapTarget },
    scoreBlock: { paddingHorizontal: spacing.lg, paddingTop: spacing.xs, gap: spacing.xs },
    title: { ...typography.titleDisplay, color: flawless ? colors.success : colors.textPrimary },
    verdict: { ...typography.secondary, color: colors.textSecondary },
    strip: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
    group: { paddingTop: spacing.xl, paddingHorizontal: spacing.lg, gap: spacing.sm },
    missedLabel: { ...typography.captionEyebrow, color: colors.error },
    rightLabel: { ...typography.captionEyebrow, color: colors.successText },
    cards: { gap: spacing.xs + spacing.nudge },
    spacer: { flex: 1, minHeight: spacing.lg },
    actions: { paddingHorizontal: spacing.lg, gap: spacing.sm },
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

  if (!squad || !current) return null;

  const teamName = squadDisplayName(squad, language);
  const { missed, right } = examGroups(round.results);
  const strip = round.results.map((r) => ({
    no: r.question.memberNo,
    correct: r.correct === true,
  }));
  // Only the photos this screen shows: the missed cards' (the circles of a
  // flawless exam show every player's).
  const photoCredits = photoCreditRows(flawless ? round.results : missed, (id) =>
    photoFor(getPlayer(id)),
  );
  const actionAt = (k: number) => beats.actions + k * resultsTimeline.actionsStagger;
  const rise = (at: number) =>
    riseIn(celebration.settled, spotlightMotion.numberRise, resultsTimeline.rise, at);

  const retake = () => {
    if (leaving.current) return;
    leaving.current = true;
    useSession.getState().startExam(squad, getRoster(squadId), getExamPools());
    // Results builds the exam, so the question screen finds it playing and
    // sends nothing for it: the start is counted here, as Retry's is (#221).
    track('round.started', { squad: squad.id, kind: squad.kind, level: 'exam', source: 'retry' });
    router.replace({ pathname: '/play/[squadId]/exam', params: { squadId } });
  };
  const chooseDifferentTeam = () => {
    useSession.getState().reset();
    router.dismissTo('/team-picker');
  };
  const studySquad = () => {
    router.push({ pathname: '/team/[squadId]/study', params: { squadId, from: 'results' } });
  };
  // A flawless exam leads with another squad, as a level's last 10/10 does
  // (canvas proposal 11), and Retake becomes the icon beside Study; any other
  // leads with the retake.
  const main = flawless
    ? { label: t.results.chooseTeam, onPress: chooseDifferentTeam }
    : { label: t.exam.retake, onPress: retake };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      alwaysBounceVertical={false}
      onTouchStart={celebration.skip}
    >
      {/* Re-keyed when the celebration settles, so a skip shows every
          animation's end frame at once (spec 2026-12-07 §4). */}
      <View key={celebration.settled ? 'end' : 'play'} style={styles.frame}>
        <View style={styles.topBar} {...titleFocus.chrome}>
          <Pressable
            testID="exam-results-close"
            onPress={chooseDifferentTeam}
            accessibilityRole="button"
            accessibilityLabel={t.results.close}
            style={({ pressed }) => [styles.close, pressed && { opacity: opacity.settled }]}
          >
            <CloseGlyph color={colors.textSecondary} />
          </Pressable>
          <Text
            style={styles.context}
            numberOfLines={1}
            maxFontSizeMultiplier={fontScaleCap.display}
          >
            {[teamName, t.examMode.title].join(' · ')}
          </Text>
          <View style={styles.balance} />
        </View>

        <View>
          {flawless && beats.wall !== null ? (
            <RoundWall
              numbers={strip.map((s) => s.no)}
              at={beats.wall}
              settled={celebration.settled}
            />
          ) : null}
          <View style={styles.scoreBlock}>
            <ResultScore
              correct={score.correct}
              attempted={score.attempted}
              outcomes={strip.map((s) => s.correct)}
              tier={tier}
              strikeAt={beats.strike}
              settled={celebration.settled}
            />
            <Animated.Text
              ref={titleRef}
              entering={rise(beats.title)}
              style={styles.title}
              maxFontSizeMultiplier={fontScaleCap.display}
              accessibilityRole="header"
            >
              {flawless ? A_LA_ESCUADRA_TITLE : t.results.failTitle}
            </Animated.Text>
            {flawless ? (
              <Animated.Text entering={rise(beats.verdict)} style={styles.verdict}>
                {t.exam.flawlessVerdict(teamName, squad.season, score.attempted)}
              </Animated.Text>
            ) : null}
          </View>
        </View>

        <TimeBox
          model={timeBox(
            round.previousBest,
            { score: score.correct, ms: round.activeMs, total: score.attempted },
            squad.lastUpdated,
          )}
          at={beats.time}
          settled={celebration.settled}
        />

        <View style={styles.strip}>
          <RoundStrip items={strip} numbered={false} settled={celebration.settled} />
        </View>

        {flawless ? (
          <RosterCircles
            results={round.results}
            marker={squad.marker}
            label={{ text: t.results.nothingMissed(round.results.length), at: beats.label }}
            at={beats.list}
            settled={celebration.settled}
          />
        ) : (
          <>
            {missed.length > 0 ? (
              <View style={styles.group}>
                <Animated.Text entering={rise(beats.label)} style={styles.missedLabel}>
                  {t.results.missedCount(missed.length)}
                </Animated.Text>
                <View style={styles.cards}>
                  {missed.map((result, i) => (
                    <Animated.View
                      key={result.question.playerId}
                      entering={slideIn(
                        celebration.settled,
                        spotlightMotion.slide,
                        resultsTimeline.rise,
                        beats.list + Math.min(i, 3) * resultsTimeline.cardStagger,
                      )}
                    >
                      <ExamMissCard
                        result={result}
                        photo={photoFor(getPlayer(result.question.playerId))}
                        marker={squad.marker}
                      />
                    </Animated.View>
                  ))}
                </View>
              </View>
            ) : null}
            {right.length > 0 ? (
              <Animated.View entering={rise(beats.list)} style={styles.group}>
                <Text style={styles.rightLabel}>{t.exam.rightCount(right.length)}</Text>
                <View>
                  {right.map((result, i) => (
                    <ExamRightRow key={result.question.playerId} result={result} first={i === 0} />
                  ))}
                </View>
              </Animated.View>
            ) : null}
          </>
        )}

        <View style={styles.spacer} />

        <View style={styles.actions}>
          <Animated.View entering={rise(actionAt(0))}>
            <Pressable
              testID="exam-results-primary"
              onPress={main.onPress}
              accessibilityRole="button"
              style={({ pressed }) => [styles.cta, pressed && { opacity: opacity.settled }]}
            >
              <Text style={styles.ctaText} maxFontSizeMultiplier={fontScaleCap.button}>
                {main.label}
              </Text>
            </Pressable>
          </Animated.View>
          <Animated.View entering={rise(actionAt(1))} style={styles.row}>
            <Pressable
              testID="exam-results-study"
              onPress={studySquad}
              accessibilityRole="button"
              style={({ pressed }) => [styles.outline, pressed && { opacity: opacity.settled }]}
            >
              <Text style={styles.outlineText} maxFontSizeMultiplier={fontScaleCap.button}>
                {t.results.studySquad}
              </Text>
            </Pressable>
            {flawless ? (
              <Pressable
                testID="exam-results-retake"
                onPress={retake}
                accessibilityRole="button"
                accessibilityLabel={t.exam.retake}
                style={({ pressed }) => [styles.retry, pressed && { opacity: opacity.settled }]}
              >
                <RetryGlyph color={colors.textPrimary} />
              </Pressable>
            ) : null}
          </Animated.View>
          <Animated.View entering={rise(actionAt(2))}>
            <PhotoCredits rows={photoCredits} onOpenChange={setCrediting} />
          </Animated.View>
        </View>
      </View>
    </ScrollView>
  );
}
