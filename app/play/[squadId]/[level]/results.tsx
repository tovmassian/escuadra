import { PlayerCard } from '@/components/PlayerCard';
import { ResultsActions } from '@/components/ResultsActions';
import { ResultsHeader } from '@/components/ResultsHeader';
import { ResultsTopBar } from '@/components/ResultsTopBar';
import { RoundStrip } from '@/components/RoundStrip';
import { RosterCircles } from '@/components/RosterCircles';
import { ShareSheet } from '@/components/ShareSheet';
import { TipsLayer, type TipSpec } from '@/components/TipsLayer';
import { useCelebration } from '@/hooks/useCelebration';
import { useResultsNavigation } from '@/hooks/useResultsNavigation';
import { useReviewPrompt } from '@/hooks/useReviewPrompt';
import { useTips } from '@/hooks/useTips';
import { useTitleFocus } from '@/hooks/useTitleFocus';
import { squadDisplayName } from '@/i18n/displayNames';
import { useLanguage, useT } from '@/i18n/useT';
import { riseIn, slideIn } from '@/lib/entering';
import { photoCreditRows, photoFor } from '@/lib/photos';
import type { Level } from '@/lib/questionEngine';
import {
  failCornerTone,
  missedLine,
  missedSpoken,
  resultActions,
  resultCopy,
  resultTier,
  timeBox,
  type PrimaryAction,
} from '@/lib/resultsView';
import { getPlayer, getRoster, getSquad } from '@/lib/squads';
import { track } from '@/lib/telemetry';
import { resultsTips } from '@/lib/tips';
import { selectMissed, selectScore, useSession, type QuestionResult } from '@/stores/session';
import {
  radii,
  resultsTimeline,
  sizes,
  spacing,
  spotlightMotion,
  typography,
} from '@/theme/tokens';
import { useThemeColors } from '@/theme/useTheme';
import type { TeamMarker } from '@/types/squad';
import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type Ref } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextInstance,
  type ViewInstance,
  type ScrollViewInstance,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MAX_LEVEL: Level = 3;

// The Results screen (spec §3), top to bottom: a top bar (close, the team and
// level, share), the score with its escuadra corner, the tier's title and
// verdict, the round strip, then the missed players as swipeable cards (or,
// on a 10/10, the ten players in circles), and the actions. The share button
// opens the share sheet (spec §4.1), a modal over the screen. Its motion is the
// celebration carve-out (`resultsTimeline`, spec §6): the strip fills and the
// score counts up with it, then the tier's beat, then the actions. The timeline
// is `useCelebration`'s (`lib/celebration.ts`); a flawless round's runs longer,
// with the round's shirt numbers rising behind the score, and a tap skips it to
// its end frame (spec 2026-12-07 §4). The time box sits under the verdict. The
// top bar, the head and the actions are shared with the exam's Results.
export default function Results() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const t = useT();
  const language = useLanguage();
  const { squadId, level: levelParam } = useLocalSearchParams<{ squadId: string; level: string }>();
  const level = Number(levelParam) as Level;
  // The finished round, read once as the screen opens. Retry, the next level
  // and the X change the session while this screen is still up, animating
  // out: read live, it redrew with the next round's empty strip, or nothing.
  const [round] = useState(() => {
    const { squadId, level, results, earlierRounds, activeMs, previousBest } =
      useSession.getState();
    return { squadId, level, results, earlierRounds, activeMs, previousBest };
  });
  const squad = getSquad(squadId);
  const score = selectScore(round.results);
  const tier = resultTier(score.correct, score.attempted);
  const celebration = useCelebration(
    tier,
    round.results.length,
    t.common.scoreSpoken(score.correct, score.attempted),
  );
  const { beats } = celebration;
  const hasNextLevel = level < MAX_LEVEL;
  // The share sheet, opened from the top bar rather than leaving the screen.
  const [sharing, setSharing] = useState(false);
  // The photo-credits sheet, and a credit's in-app browser opened from it.
  const [crediting, setCrediting] = useState(false);

  // How to play (#184): once, after the first round ever, when the
  // celebration is over. The misses' cards, then the actions, scrolled to on a
  // short screen. A tip with nothing to point at is left out, and with both
  // out the layer never opens, so Results keeps its tips for next time.
  // Not behind a sheet opened before then, or Study pushed over Results: the
  // tips wait for it to close.
  const focused = useIsFocused();
  const tips = useTips('results', celebration.celebrated && focused && !sharing && !crediting);
  const missed = selectMissed(round.results);
  const tipKeys = resultsTips({
    missed: missed.length,
    passed: tier !== 'fail',
    hasNextLevel,
  });
  const showTips = tips.open && tipKeys.length > 0;
  const scrollRef = useRef<ScrollViewInstance>(null);
  const offset = useRef(0);
  const missedRef = useRef<ViewInstance>(null);
  const actionsRef = useRef<ViewInstance>(null);
  const titleRef = useRef<TextInstance>(null);
  const titleFocus = useTitleFocus(titleRef, !showTips);
  // Set once a new round starts, so a second tap before Results leaves starts
  // no second round.
  const leaving = useRef(false);

  const { chooseDifferentTeam, studySquad } = useResultsNavigation(squadId);
  // The rating prompt (#57), held off while a sheet or the tips cover the screen.
  useReviewPrompt({
    flawless: tier === 'excellent' && !!squad && round.squadId === squadId && round.level === level,
    earlierRounds: round.earlierRounds,
    celebrated: celebration.celebrated,
    covered: sharing || crediting || showTips,
  });

  const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    frame: { flexGrow: 1 },
    content: {
      flexGrow: 1,
      paddingTop: insets.top,
      paddingBottom: insets.bottom + spacing.lg,
    },
    strip: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
    spacer: { flex: 1, minHeight: spacing.lg },
  });

  if (!squad || round.squadId !== squadId || round.level !== level) return null;

  const teamName = squadDisplayName(squad, language);
  const copy = resultCopy({ tier, level, hasNextLevel, teamName, season: squad.season }, t);
  const actions = resultActions(tier !== 'fail', hasNextLevel);
  const strip = round.results.map((r) => ({
    no: r.question.memberNo,
    correct: r.correct === true,
  }));
  const photoCredits = photoCreditRows(round.results, (id) => photoFor(getPlayer(id)));

  const retry = (atLevel: Level) => {
    if (leaving.current) return;
    leaving.current = true;
    const roster = getRoster(squadId);
    useSession.getState().startRound(squad, roster, atLevel);
    // Results builds this round, so the question screen finds it playing and
    // sends nothing for it: the start is counted here (#221).
    track('round.started', {
      squad: squad.id,
      kind: squad.kind,
      level: atLevel,
      source: atLevel === level ? 'retry' : 'nextLevel',
    });
    router.replace({
      pathname: '/play/[squadId]/[level]',
      params: { squadId, level: String(atLevel) },
    });
  };

  const primary: Record<PrimaryAction, { label: string; onPress: () => void }> = {
    retry: { label: t.results.retry, onPress: () => retry(level) },
    nextLevel: {
      label: t.results.playLevel(level + 1),
      onPress: () => retry((level + 1) as Level),
    },
    chooseTeam: { label: t.results.chooseTeam, onPress: chooseDifferentTeam },
  };
  const main = primary[actions.primary];
  const tipSpecs: TipSpec[] = tipKeys.map((key) => ({
    target: key === 'missed' ? missedRef : actionsRef,
    radius: radii.xl,
    ...t.tips.results[key],
  }));

  return (
    <>
      <ScrollView
        ref={scrollRef}
        onScroll={(e) => {
          offset.current = e.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
        {...(showTips ? tips.contentA11y : {})}
        style={styles.root}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical={false}
        onTouchStart={celebration.skip}
      >
        {/* Re-keyed when the celebration settles, so a skip shows every
            animation's end frame at once (spec 2026-12-07 §4). */}
        <View key={celebration.settled ? 'end' : 'play'} style={styles.frame}>
          <ResultsTopBar
            context={[teamName, t.common.level(level)].join(' · ')}
            close={{ testID: 'results-close', onPress: chooseDifferentTeam }}
            share={{ testID: 'results-share', onPress: () => setSharing(true) }}
            chrome={titleFocus.chrome}
          />

          <ResultsHeader
            tier={tier}
            failTone={failCornerTone(level)}
            score={score}
            strip={strip}
            title={copy.title}
            titleRef={titleRef}
            verdict={{ text: copy.verdict, spoken: copy.verdictSpoken }}
            time={timeBox(
              round.previousBest,
              { score: score.correct, ms: round.activeMs },
              squad.lastUpdated,
            )}
            beats={beats}
            settled={celebration.settled}
          />

          <View style={styles.strip}>
            <RoundStrip items={strip} settled={celebration.settled} />
          </View>

          {missed.length > 0 ? (
            <MissedCards
              ref={missedRef}
              missed={missed}
              marker={squad.marker}
              beat={beats.list}
              settled={celebration.settled}
            />
          ) : null}
          {tier === 'excellent' ? (
            <RosterCircles
              results={round.results}
              marker={squad.marker}
              label={{ text: t.results.nothingMissed(round.results.length), at: beats.label }}
              at={beats.list}
              settled={celebration.settled}
            />
          ) : null}

          <View style={styles.spacer} />

          <ResultsActions
            ref={actionsRef}
            primary={{ testID: 'results-primary', ...main }}
            study={{ testID: 'results-study', onPress: studySquad }}
            retry={
              actions.retryIcon
                ? { testID: 'results-retry', label: t.results.retry, onPress: () => retry(level) }
                : null
            }
            credits={photoCredits}
            onCreditsOpenChange={setCrediting}
            at={beats.actions}
            settled={celebration.settled}
          />
        </View>
      </ScrollView>
      <ShareSheet
        visible={sharing}
        onClose={() => setSharing(false)}
        card={{
          teamName,
          season: squad.season,
          level,
          items: strip,
          marker: squad.marker,
        }}
        text={{ teamName, level, outcomes: round.results.map((r) => r.correct) }}
        onShared={(format) =>
          track('result.shared', {
            squad: squad.id,
            kind: squad.kind,
            level,
            score: score.correct,
            format,
          })
        }
      />
      {/* Last, so the layer covers the whole screen. */}
      {showTips && (
        <TipsLayer
          tips={tipSpecs}
          onClose={tips.close}
          onSkip={tips.skip}
          onShown={tips.onShown}
          scrollBy={(dy) =>
            scrollRef.current?.scrollTo({ y: Math.max(0, offset.current + dy), animated: false })
          }
        />
      )}
    </>
  );
}

// The missed players as a row of cards that snaps one card at a time. Each
// slides in from the right at the tier's beat, `cardStagger` apart. `ref` is
// the label and cards' (the How to play tip's target), inside the section's
// top padding, so the ring stays clear of the round strip above.
function MissedCards({
  ref,
  missed,
  marker,
  beat,
  settled,
}: {
  ref?: Ref<ViewInstance>;
  missed: QuestionResult[];
  marker: TeamMarker;
  beat: number;
  settled: boolean;
}) {
  const colors = useThemeColors();
  const t = useT();
  const language = useLanguage();
  const card = sizes.playerCard.results;
  const styles = StyleSheet.create({
    section: { paddingTop: spacing.xl },
    missedBody: { gap: spacing.sm },
    labelRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
    },
    label: { ...typography.captionEyebrow, color: colors.error },
    hint: { ...typography.secondarySmall, color: colors.textMuted },
    list: { paddingHorizontal: spacing.lg },
  });

  return (
    <View style={styles.section}>
      <View ref={ref} collapsable={false} style={styles.missedBody}>
        <Animated.View
          entering={riseIn(settled, spotlightMotion.rise, resultsTimeline.rise, beat)}
          style={styles.labelRow}
        >
          <Text style={styles.label}>{t.results.missedCount(missed.length)}</Text>
          {missed.length > 2 ? <Text style={styles.hint}>{t.results.swipeForAll}</Text> : null}
        </Animated.View>
        <FlatList
          horizontal
          data={missed}
          keyExtractor={(r) => r.question.playerId}
          renderItem={({ item, index }) => (
            <Animated.View
              entering={slideIn(
                settled,
                spotlightMotion.slide,
                resultsTimeline.rise,
                beat + index * resultsTimeline.cardStagger,
              )}
            >
              <PlayerCard
                width={card.width}
                height={card.height}
                shirtNumber={item.question.memberNo}
                name={item.question.playerName}
                line={missedLine(item, language, t)}
                lineSpoken={missedSpoken(item, language, t)}
                photo={photoFor(getPlayer(item.question.playerId))}
                marker={marker}
              />
            </Animated.View>
          )}
          ItemSeparatorComponent={CardGap}
          snapToInterval={card.width + spacing.sm}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.list}
        />
      </View>
    </View>
  );
}

function CardGap() {
  return <View style={{ width: spacing.sm }} />;
}
