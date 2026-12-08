import { ExamMissCard } from '@/components/ExamMissCard';
import { ExamRightRow } from '@/components/ExamRightRow';
import { ResultsActions } from '@/components/ResultsActions';
import { ResultsHeader } from '@/components/ResultsHeader';
import { ResultsTopBar } from '@/components/ResultsTopBar';
import { RosterCircles } from '@/components/RosterCircles';
import { RoundStrip } from '@/components/RoundStrip';
import { ShareSheet } from '@/components/ShareSheet';
import { useCelebration } from '@/hooks/useCelebration';
import { useResultsNavigation } from '@/hooks/useResultsNavigation';
import { useReviewPrompt } from '@/hooks/useReviewPrompt';
import { useTitleFocus } from '@/hooks/useTitleFocus';
import { squadDisplayName } from '@/i18n/displayNames';
import { useLanguage, useT } from '@/i18n/useT';
import { riseIn, slideIn } from '@/lib/entering';
import { examGroups, examResultCopy } from '@/lib/examResultsView';
import { photoCreditRows, photoFor } from '@/lib/photos';
import { resultStamp, resultTier, scoreLabel, timeBox } from '@/lib/resultsView';
import { getExamPools, getPlayer, getRoster, getSquad } from '@/lib/squads';
import { track } from '@/lib/telemetry';
import { selectScore, useSession } from '@/stores/session';
import { resultsTimeline, spacing, spotlightMotion, typography } from '@/theme/tokens';
import { useThemeColors } from '@/theme/useTheme';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, type TextInstance } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Exam mode's Results (spec 2026-12-07 §1, The reveal; canvas proposals 7 and
// 11): the score, the title, the time box, one strip segment per player, the
// misses as cards with every part, the right players as rows, then the actions
// and the photo credits. A flawless exam is a la escuadra: the levels'
// celebration, timed for its length, with the wall and the circles in place of
// the lists. An exam passes at the levels' 80% (`passMark`), with a passed
// level's motion, and the score carries the exam's stamp in place of the
// corner: Failed, Passed or Excellent (`resultStamp`, spec 2026-12-07 §1, The
// stamp). Share opens the levels' share sheet. The top bar, the head and the
// actions are the level Results' own.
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
  const tier = resultTier(score.correct, score.attempted);
  const flawless = tier === 'excellent';
  const stamp = resultStamp('exam', tier);
  const celebration = useCelebration(
    tier,
    round.results.length,
    scoreLabel(score.correct, score.attempted, stamp, t),
    true,
  );
  const { beats } = celebration;
  // The photo-credits sheet, and a credit's in-app browser opened from it.
  const [crediting, setCrediting] = useState(false);
  // The share sheet, opened from the top bar, as on a level's Results.
  const [sharing, setSharing] = useState(false);
  const titleRef = useRef<TextInstance>(null);
  const titleFocus = useTitleFocus(titleRef, true);
  // Set once a new exam starts, so a second tap before Results leaves starts
  // no second one.
  const leaving = useRef(false);
  const current = !!squad && round.squadId === squadId && round.level === 'exam';

  const { chooseDifferentTeam, studySquad } = useResultsNavigation(squadId);
  // The rating prompt, as on a level's Results (#57).
  useReviewPrompt({
    flawless: flawless && current,
    earlierRounds: round.earlierRounds,
    celebrated: celebration.celebrated,
    covered: crediting || sharing,
  });

  const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    content: { flexGrow: 1, paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg },
    frame: { flexGrow: 1 },
    strip: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
    group: { paddingTop: spacing.xl, paddingHorizontal: spacing.lg, gap: spacing.sm },
    missedLabel: { ...typography.captionEyebrow, color: colors.error },
    rightLabel: { ...typography.captionEyebrow, color: colors.successText },
    cards: { gap: spacing.xs + spacing.nudge },
    spacer: { flex: 1, minHeight: spacing.lg },
  });

  if (!squad || !current) return null;

  const teamName = squadDisplayName(squad, language);
  const copy = examResultCopy({ tier, total: score.attempted, teamName, season: squad.season }, t);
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
  // A flawless exam leads with another squad, as a level's last 10/10 does
  // (canvas proposal 11), and Retake becomes the icon beside Study; any other
  // leads with the retake.
  const main = flawless
    ? { label: t.results.chooseTeam, onPress: chooseDifferentTeam }
    : { label: t.exam.retake, onPress: retake };

  return (
    <>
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
          <ResultsTopBar
            context={[teamName, t.examMode.title].join(' · ')}
            close={{ testID: 'exam-results-close', onPress: chooseDifferentTeam }}
            share={{ testID: 'exam-results-share', onPress: () => setSharing(true) }}
            chrome={titleFocus.chrome}
          />

          <ResultsHeader
            tier={tier}
            stamp={stamp}
            score={score}
            strip={strip}
            title={copy.title}
            titleRef={titleRef}
            verdict={copy.verdict}
            time={timeBox(
              round.previousBest,
              { score: score.correct, ms: round.activeMs, total: score.attempted },
              squad.lastUpdated,
            )}
            beats={beats}
            settled={celebration.settled}
          />

          <View style={styles.strip}>
            <RoundStrip items={strip} numbered={false} settled={celebration.settled} />
          </View>

          {flawless ? (
            <RosterCircles
              results={right}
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
                      <ExamRightRow
                        key={result.question.playerId}
                        result={result}
                        first={i === 0}
                      />
                    ))}
                  </View>
                </Animated.View>
              ) : null}
            </>
          )}

          <View style={styles.spacer} />

          <ResultsActions
            primary={{ testID: 'exam-results-primary', ...main }}
            study={{ testID: 'exam-results-study', onPress: studySquad }}
            retry={
              flawless
                ? { testID: 'exam-results-retake', label: t.exam.retake, onPress: retake }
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
          level: 'exam',
          items: strip,
          marker: squad.marker,
        }}
        text={{ teamName, level: 'exam', outcomes: round.results.map((r) => r.correct) }}
        onShared={(format) =>
          track('result.shared', {
            squad: squad.id,
            kind: squad.kind,
            level: 'exam',
            score: score.correct,
            format,
          })
        }
      />
    </>
  );
}
