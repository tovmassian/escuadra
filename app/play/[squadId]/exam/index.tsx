import { CloseGlyph } from '@/components/ActionGlyphs';
import { ExamInput } from '@/components/ExamInput';
import { ExamProgress } from '@/components/ExamProgress';
import { RoundButton } from '@/components/RoundBackButton';
import { SlotChip } from '@/components/SlotChip';
import { TeamMarker } from '@/components/TeamMarker';
import { TipsLayer } from '@/components/TipsLayer';
import { useAppActive } from '@/hooks/useAppActive';
import { useFocusHandOff } from '@/hooks/useFocusHandOff';
import { useKeyboardUp } from '@/hooks/useKeyboardUp';
import { useRoundClock } from '@/hooks/useRoundClock';
import { useRoundPhotoPrefetch } from '@/hooks/useRoundPhotoPrefetch';
import { useTips } from '@/hooks/useTips';
import { useTitleFocus } from '@/hooks/useTitleFocus';
import { squadDisplayName } from '@/i18n/displayNames';
import { useLanguage, useT } from '@/i18n/useT';
import { examChoices, examSlots } from '@/lib/examView';
import { isFlawless } from '@/lib/resultsView';
import { trackLeftRound } from '@/lib/roundSignals';
import { examMisses, previousBestValue } from '@/lib/roundStats';
import { drawsRound, partCounter, startsNewRound } from '@/lib/roundView';
import { scoreKey } from '@/lib/scoring';
import { getExamPools, getRoster, getSquad } from '@/lib/squads';
import { bannerBands, heroTextAlpha, withAlpha } from '@/lib/stageView';
import { track } from '@/lib/telemetry';
import { roundSeconds } from '@/lib/telemetryEvents';
import { useProgress } from '@/stores/progress';
import { selectScore, useSession } from '@/stores/session';
import { examBannerWash, fontScaleCap, radii, sizes, spacing, typography } from '@/theme/tokens';
import { useThemeColors, useThemeName } from '@/theme/useTheme';
import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
  type TextInstance,
  type ViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Exam mode's question screen (spec 2026-12-07 §1; the Exam boards): the top
// bar with the team and the count, the progress bar, the team's bands with the
// shirt number and the part chips, the part's heading, then the field and its
// list above the keyboard. Nothing says right or wrong until Results. Back
// leaves the exam as it leaves a level, and the round lives in the ephemeral
// session.
export default function Exam() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const themeName = useThemeName();
  const t = useT();
  const language = useLanguage();
  const { squadId, seed: seedParam } = useLocalSearchParams<{ squadId: string; seed?: string }>();
  // Optional `?seed=` makes a round reproducible, for the screenshot capture.
  const seed = seedParam === undefined ? undefined : Number(seedParam);
  const session = useSession();
  const setLastPlayed = useProgress((s) => s.setLastPlayed);
  const recordScore = useProgress((s) => s.recordScore);
  const squad = getSquad(squadId);
  // The round this screen opened on, when it starts a new one below: never
  // drawn (`drawsRound`).
  const [replaced] = useState(() => {
    const opened = useSession.getState();
    return startsNewRound(opened, squadId, 'exam') ? opened.questions : null;
  });

  useEffect(() => {
    if (!squad) return;
    if (startsNewRound(session, squadId, 'exam')) {
      // A round still in progress for another squad or level is thrown away here.
      trackLeftRound();
      session.startExam(
        squad,
        getRoster(squadId),
        getExamPools(),
        Number.isFinite(seed) ? seed : undefined,
      );
      track('round.started', {
        squad: squad.id,
        kind: squad.kind,
        level: 'exam',
        source: 'ladder',
      });
    }
    setLastPlayed(squadId, 'exam');
    // Only when the route target changes: starting a round mutates `session`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [squadId, seedParam]);

  // As the level screen: the exam is over when the phase turns `complete`
  // while the screen is up, never on mount (#222).
  const seenPhase = useRef(session.phase);
  useEffect(() => {
    const previous = seenPhase.current;
    seenPhase.current = session.phase;
    if (previous !== 'playing' || session.phase !== 'complete') return;
    if (session.squadId !== squadId || session.level !== 'exam' || !squad) return;
    const score = selectScore(session.results);
    const { bestScores } = useProgress.getState();
    session.setEarlierRounds(Object.keys(bestScores).length > 0);
    const best = bestScores[scoreKey(squadId, 'exam')];
    session.setPreviousBest(best);
    const total = session.results.length;
    const activeMs = useSession.getState().activeMs;
    recordScore(squadId, 'exam', { score: score.correct, ms: activeMs, total }, squad.lastUpdated);
    // Counts only: nothing typed, no names (spec §7; About says so).
    track('round.completed', {
      squad: squad.id,
      kind: squad.kind,
      level: 'exam',
      score: score.correct,
      aLaEscuadra: isFlawless(score.correct, score.attempted),
      previousBest: previousBestValue(best),
      ...examMisses(session.results),
      seconds: roundSeconds(activeMs, 'exam'),
      total,
    });
    router.replace({ pathname: '/play/[squadId]/exam/results', params: { squadId } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.phase]);

  // How to play: once, on the first player, before any part is answered.
  const firstQuestion =
    session.phase === 'playing' &&
    session.squadId === squadId &&
    session.level === 'exam' &&
    session.currentIndex === 0 &&
    session.currentPartIndex === 0 &&
    session.results[0]?.parts.every((p) => p === null) === true &&
    session.results[0]?.dontKnowAt === undefined;
  const tips = useTips('exam', firstQuestion);
  // The round's active time (#221): only while this screen is the one in front,
  // the app is active and no tip covers the question.
  const focused = useIsFocused();
  const appActive = useAppActive();
  const roundClock = useRoundClock(
    focused &&
      appActive &&
      !tips.open &&
      session.phase === 'playing' &&
      session.squadId === squadId &&
      session.level === 'exam',
  );
  // Every player's photo, as the exam starts: its Results show the players
  // missed (every player only on a flawless exam), so loading their photos
  // there would tell Wikimedia which ones they were.
  useRoundPhotoPrefetch(session.questions, session.squadId === squadId && session.level === 'exam');
  const inputRef = useRef<ViewInstance>(null);
  const headingRef = useRef<TextInstance>(null);
  // A screen reader starts on the part's heading, as it starts on a level's prompt.
  const titleFocus = useTitleFocus(headingRef, !tips.open);
  // A later part or player starts on its heading too (#226): the tapped
  // suggestion or chip goes with the answer, so VoiceOver waits on the progress
  // bar, which stays, and moves to the heading once the next part is up.
  const progressRef = useRef<ViewInstance>(null);
  const partKey = `${session.currentIndex}:${session.currentPartIndex}`;
  const handOff = useFocusHandOff(headingRef, progressRef, partKey);
  const keyboardUp = useKeyboardUp();
  // The keyboard takes the lower half, so the screen scrolls under it; the
  // layer scrolls a tip's target into view.
  const scrollRef = useRef<ScrollViewInstance>(null);
  const offset = useRef(0);

  const question = session.questions[session.currentIndex];
  const part = question?.parts[session.currentPartIndex];
  const choices = useMemo(
    () => (part ? examChoices(part, language) : []),
    // The pools are shared between players, so this re-sorts only per part kind.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [part?.options, part?.kind, language],
  );

  const bands = squad ? bannerBands(squad.marker) : [];
  // The wash behind the number and chips: the board's, raised where a band
  // (Real Madrid's white, a black one in light theme) needs it.
  const veil = withAlpha(
    colors.background,
    squad
      ? Math.max(examBannerWash.veil[themeName], heroTextAlpha(bands, themeName))
      : examBannerWash.veil[themeName],
  );
  const corner = sizes.corner.ladder;

  const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    // The keyboard covers the bottom inset, and `padding` lifts the content to it.
    column: { flex: 1, paddingTop: insets.top, paddingBottom: keyboardUp ? 0 : insets.bottom },
    topBar: {
      minHeight: sizes.roundButton,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
    },
    team: { flex: 1, minWidth: 0, gap: spacing.xxs },
    teamName: { ...typography.teamName, color: colors.textPrimary },
    teamSub: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    mode: { ...typography.pillLabel, color: colors.textSecondary, flexShrink: 1 },
    count: {
      minWidth: sizes.topBar.pillMinWidth,
      minHeight: sizes.topBar.pill + spacing.xxs,
      paddingHorizontal: spacing.sm + spacing.nudge,
      borderRadius: radii.pill,
      backgroundColor: colors.chipBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    countText: { ...typography.statMono, color: colors.textPrimary },
    progress: { paddingTop: spacing.sm },
    scroll: { flex: 1 },
    scrollContent: { flexGrow: 1, paddingTop: spacing.sm, paddingBottom: spacing.md },
    banner: {
      minHeight: sizes.examBanner,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xxs,
    },
    bands: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
    veil: { ...StyleSheet.absoluteFill, backgroundColor: veil },
    // minWidth, not width: a number at large system text can still grow.
    numberBox: {
      minWidth: sizes.examBannerNumber,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.xxs,
    },
    number: { ...typography.shirtNumberCompact, color: colors.onStage },
    corner: {
      marginTop: spacing.xxs,
      width: corner.arm,
      height: corner.arm,
      borderTopWidth: corner.bar,
      borderRightWidth: corner.bar,
      borderColor: colors.accentLine,
    },
    slots: { flex: 1, minWidth: 0, gap: spacing.xxs + spacing.nudge },
    body: {
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm + spacing.nudge,
      gap: spacing.sm,
    },
    headingRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    heading: { ...typography.promptCompact, color: colors.textPrimary, flexShrink: 1 },
    partNo: { ...typography.statMonoSmall, color: colors.textMuted },
  });

  if (!squad || !drawsRound(session, squadId, 'exam', replaced)) return null;
  const result = session.results[session.currentIndex];
  if (!question || !part || !result) return null;

  const slots = examSlots(question, result, session.currentPartIndex);
  const counter = partCounter(question, session.currentPartIndex, t);
  const heading =
    part.kind === 'name'
      ? t.round.whoWears(question.memberNo)
      : part.kind === 'position'
        ? t.round.askPosition
        : part.kind === 'club'
          ? t.round.askClub
          : t.round.askNationality;

  // Leave throws the exam away, as the level screen's does (#221).
  const exit = () => {
    roundClock.stop();
    trackLeftRound();
    session.reset();
    router.back();
  };

  return (
    // `padding` on both platforms: SDK 58 draws edge to edge, so Android no longer
    // resizes the window for the keyboard.
    <KeyboardAvoidingView style={styles.root} behavior="padding">
      <View style={styles.column} {...tips.contentA11y}>
        <View style={styles.topBar} {...titleFocus.chrome}>
          <RoundButton
            testID="exam-close"
            onPress={exit}
            accessibilityRole="button"
            accessibilityLabel={t.exam.leave}
          >
            <CloseGlyph color={colors.textPrimary} />
          </RoundButton>
          <View style={styles.team}>
            <Text
              style={styles.teamName}
              numberOfLines={1}
              maxFontSizeMultiplier={fontScaleCap.display}
            >
              {squadDisplayName(squad, language)}
            </Text>
            <View style={styles.teamSub}>
              <TeamMarker marker={squad.marker} variant="banner" />
              <Text
                style={styles.mode}
                numberOfLines={1}
                maxFontSizeMultiplier={fontScaleCap.display}
              >
                {t.examMode.title}
              </Text>
            </View>
          </View>
          {/* The bar below speaks the count. */}
          <View
            style={styles.count}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Text style={styles.countText} maxFontSizeMultiplier={fontScaleCap.display}>
              {session.currentIndex + 1}/{session.questions.length}
            </Text>
          </View>
        </View>
        <View style={styles.progress} {...titleFocus.chrome}>
          <ExamProgress
            ref={progressRef}
            n={session.currentIndex + 1}
            total={session.questions.length}
          />
        </View>

        <ScrollView
          ref={scrollRef}
          onScroll={(e) => {
            offset.current = e.nativeEvent.contentOffset.y;
          }}
          scrollEventThrottle={16}
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          alwaysBounceVertical={false}
        >
          <View style={styles.banner} {...titleFocus.chrome}>
            <View
              style={styles.bands}
              pointerEvents="none"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              {bands.map((band, i) => (
                <View key={i} style={{ flex: band.weight, backgroundColor: band.color }} />
              ))}
            </View>
            <View
              style={styles.veil}
              pointerEvents="none"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            />
            <View style={styles.numberBox}>
              <Text
                style={styles.number}
                maxFontSizeMultiplier={fontScaleCap.display}
                accessibilityLabel={t.round.shirtNumber(question.memberNo)}
              >
                {question.memberNo}
              </Text>
              <View
                style={styles.corner}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              />
            </View>
            <View style={styles.slots}>
              {slots.map((slot) => (
                <SlotChip key={slot.key} slot={slot} solid />
              ))}
            </View>
          </View>

          <View style={styles.body}>
            <View style={styles.headingRow}>
              <Text
                ref={headingRef}
                style={styles.heading}
                maxFontSizeMultiplier={fontScaleCap.display}
                accessibilityRole="header"
                accessibilityLiveRegion="polite"
                // In its own case: Android hands TalkBack the capitals the style
                // draws, and a voice spells "WHO" out (#187).
                accessibilityLabel={heading}
              >
                {heading}
              </Text>
              {counter ? (
                <Text
                  style={styles.partNo}
                  maxFontSizeMultiplier={fontScaleCap.display}
                  accessibilityLabel={counter.spoken}
                >
                  {counter.label}
                </Text>
              ) : null}
            </View>
            <ExamInput
              ref={inputRef}
              part={part}
              choices={choices}
              heading={heading}
              partKey={partKey}
              active={!tips.open}
              onAnswer={(index) => handOff(() => session.answerPart(index))}
            />
          </View>
        </ScrollView>
      </View>
      {tips.open && (
        <TipsLayer
          tips={[{ target: inputRef, radius: radii.lg, ...t.tips.exam }]}
          kicker={t.tips.kickerExam}
          spoken={t.tips.spokenExam}
          onClose={tips.close}
          onSkip={tips.skip}
          onShown={tips.onShown}
          scrollBy={(dy) =>
            scrollRef.current?.scrollTo({ y: Math.max(0, offset.current + dy), animated: false })
          }
        />
      )}
    </KeyboardAvoidingView>
  );
}
