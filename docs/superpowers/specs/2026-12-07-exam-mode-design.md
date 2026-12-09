# Exam mode, time on every level, and Study's filters (2.1.0)

Version 2.1.0, a store build. No GitHub issue: this slice tries a spec → plan → PR → release
flow instead of issues and the board, and **this spec is the decision record** that an issue
would otherwise be (§8). The owner approved every section in a brainstorming session on
2026-12-07. The design canvas (§10) holds the screens. Its proposals are sealed here, after
the owner's review, before the plan is written. Sharing an exam, with the exam's pass mark,
was added on 2026-12-08, once the PR was open, in a second brainstorming session (§1,
Sharing an exam).

The slice has four parts:

1. **Exam mode.** The "Soon" row on Difficulty and Settings becomes a playable mode: the
   whole squad, on shirt numbers alone, answered by typing, with every answer revealed at
   the end and a result to share.
2. **Time on every level.** Each round shows its time. A best becomes the highest score, then
   the fastest time for that score.
3. **Study's filters.** Study's position pills, still the 1.x `FilterPill`, become the team
   picker's 2.0 pills.
4. **A la escuadra, honoured.** A flawless round, a level's or the exam's, opens Results
   with a longer celebration: the round's shirt numbers rise behind the score as a wall.

## 1. Exam mode

Exam mode stands beside the ladder, not on it, as the 2.0 design placed it
(`2026-10-23-difficulty-ladder-design.md` §4). It has no level number and is **always
open**: it needs no level cleared. The 17 Nov analytics baseline shows why: almost nobody
reaches level 3, and Study is used more than rounds are finished.

### Getting in

- **Difficulty:** `ExamModeRow` loses its dashed outline and its SOON chip and becomes
  pressable. It keeps the clock glyph, "Exam mode" and "The whole squad, on shirt numbers
  alone." It shows the best ("23/27 · 4:12", outdated as the ladder's bests are) or "Not
  taken yet". The ladder's focused card stays the screen's main action.
- **Settings:** the Coming next section goes, because nothing else is in it. `SoonChip`,
  `examMode.soon`, `settings.sections.comingNext` and the dashed `SettingsSection` variant
  go with it when nothing else uses them.
- **Home's Continue** opens the team's screen as today. When the exam was the last round
  played, its line names Exam mode and its best rather than a level.

### What is asked

- **Every squad member with a shirt number**, in shuffled order. Members with no number are
  not asked, but their names are among the suggestions. Progress counts players: "7/27".
- **Three parts, in the levels' order:** name, then position, then club (a nation squad) or
  nationality (a club squad). A nation squad's player with no club (`club: null`) is asked
  name and position only, so the exam covers the whole squad.
- **No photo, no stat chips.** The prompt is the shirt number on the team banner. Age,
  position and affiliation chips would give parts away.
- **One question, every part right.** A player counts only when every part asked is right,
  as on the levels. There is no partial credit.

### Answering

- **Name:** a text field, keyboard up. After **2 letters**, a strip above the keyboard
  shows **up to 5** names from the squad. **Tapping a name answers.** Return answers only
  when exactly one name is shown. Text that matches no one cannot be submitted, so nothing
  is graded fuzzily: the answer is always an exact pick.
- **Matching** (`lib/suggest.ts`, §5): both sides are folded to plain lower-case letters.
  Accents are stripped (NFD, combining marks removed), and letters that do not decompose are
  mapped (`ø`→`o`, `æ`→`ae`, `œ`→`oe`, `ß`→`ss`, `ł`→`l`, `đ`/`ð`→`d`, `þ`→`th`, `ı`→`i`).
  Any character that is not a letter or a digit separates words: spaces, hyphens, apostrophes
  and dots, and the slashes, brackets and ampersands of club names such as Bodø/Glimt. A name matches when the query is a
  prefix of the name **from the start of one of its words**: "mbap" finds Mbappé, "ode"
  Ødegaard, "vinicius j" Vinícius Júnior. Matches from the name's first word rank first,
  then the rest, each group alphabetical in the app's language.
- **Position:** the four position chips (`positionCode`, as the levels show them) take the
  strip's place. The keyboard stays up through this part (§10, proposal 3).
- **Club or nationality:** the same field and strip. Clubs come from **every club named in
  the bundled data** (about 1,500). Nationalities come from **every nationality in the
  bundled data** (177), shown and matched in the app's language (`nationalityName`).
- **Don't know** is always on screen. It ends the player: the current part and every part
  after it count as unanswered, and the player is missed.
- **No feedback until the end.** An answer gives a neutral tick and moves straight on, to
  the next part or the next player. Nothing turns green or red, no haptic tells right from
  wrong, and an answer cannot be changed.
- **One name, two players.** Grading compares the picked option's text, so where a squad
  has two players with one display name (Bhutan's two "Tenzin Dorji"), either counts.
- **Back** leaves the exam as it leaves a level. The round lives in the ephemeral session
  store, so an exam does not survive the app being killed (`stores.md`).
- **The clock** is the levels' active-time clock (`activeMs`, #221).

### The reveal

Results is where the answers appear:

- The score ("23/27"), the time, and the best, in one of three states, as on the levels:
  - **Failed,** under the pass mark: a FAILED stamp in `error` (The stamp, below). The
    title is "These are the ones to learn", with "Score 19/23 to pass." under it, as a
    failed level says what unlocks the next.
  - **Passed,** at the pass mark or above: a PASSED stamp in `accentLine`, landing with a
    passed level's motion and haptic, and the title is "Exam passed". Passing unlocks
    nothing.
  - **A la escuadra,** a flawless exam: an EXCELLENT stamp in `success`, the a la escuadra
    celebration (§4) and the same rating prompt rule (#57), whose wait starts once that
    celebration is over.
- **The pass mark** is the levels' `PASS_RATIO` (80%): the smallest score `c` with
  `c / total ≥ PASS_RATIO`, as `resultTier` decides it. One function serves both the state
  and the "to pass" line, so the two cannot drift apart. That is 19 of 23, 20 of 24 and 23
  of 28.
- **Every player, misses first,** each group by shirt number. A card shows the number, the
  name, position and club or nationality. A missed part shows what was given, or "Don't
  know", beside the right answer. A card shows the player's photo, credited, where Commons
  has one: "no images" is for the exam itself, and the reveal is study material.
- **Retake exam**, **Study this squad**, Close, and Share in the top bar.

### The stamp

Added on 2026-12-08 from the owner's review of #303: "a stamp like sticker with a drawn
rectangle inside written FAILED, PASSED, EXCELLENT. Colours - Red, Purple, Green." It
replaces the first version's red fail corner.

- **Only the exam, in place of the corner.** The exam's score has no corner; the stamp sits
  beside the score, above its "/N", where the corner was, and never moves the score or
  what follows it. A level keeps its corner: grey bars on a fail, the strike on a pass.
- **Its look:** a rubber stamp. An outer border and a drawn rectangle inside it, the word
  in capitals between them, tilted (`sizes.stamp`). It is text, not an emblem, so
  guardrail 2 does not touch it.
- **Its word and colour,** by `resultTier`: Failed in `error`, Passed in `accentLine` (the
  brand's violet, a passed level's strike), Excellent in `success`. Excellent is a flawless
  exam only. The words are `exam.stampFailed`, `exam.stampPassed` and
  `exam.stampExcellent`. A phrase breaks only between its words, into lines of up to
  ten letters ("Nicht bestanden" → NICHT / BESTANDEN), and a longer word sets smaller,
  never below 10 pt on Results (`stampText`).
- **It lands** (`stampMotion`: from larger and transparent to rest, under 300 ms): on a pass
  or a flawless exam at the strike's beat, with that beat's haptic as it lands; on a fail
  once the strip has filled, `stripEnd(segments)`, with no haptic. A flawless score still
  pops at that beat. Reduce Motion, a skipped celebration and a screen reader's flawless
  round show it at rest. The tips and the rating prompt wait until it has landed.
- **Spoken:** the score's label ends with the stamp's word ("18 of 23, Failed").
- **On Difficulty** too (added 2026-12-09, owner): the Exam mode row's best carries the
  stamp its exam earned (`examStamp`), small (`sizes.stamp.row`, 0.6×) and faint
  (`opacity.rowStamp`), hung over the best's time and score in the row's top padding, its
  right edge lined up with theirs. Grey once the best is outdated, as its score is. The
  row's spoken status adds the word after the score.
- **Hung with numbers, never a percentage** (`StampOver`, 2026-12-09): the first build hung
  it with `bottom: '100%'` from the "/N", which the web build placed right and both phones
  placed over the top bar, because React Native keeps Yoga's legacy errata on and one of
  them resolves an absolute view's percentage insets against the room its parents offered.
- **On the picture** too: the same stamp where Results draws it, scaled with the card. The picture draws it at `sizes.shareCard.stampScale` (0.85) of Results' size, so its two 13-letter words (German AUSGEZEICHNET, Spanish SOBRESALIENTE) set at 8.5 pt there, the one exception to the 10 pt floor, accepted because the picture is one fixed image whose stamp reads by its frame and colour first, and pinned by a test.

### Sharing an exam

Added on 2026-12-08 (owner). The levels' share sheet, picture and text
(`components/ShareSheet.tsx`, `components/ShareCard.tsx`, `lib/shareResult.ts`) learn the
exam; there is no second card.

- **The sheet:** the same Image and Text tabs, opened from Share in the top bar.
- **The picture:** the eyebrow "SPAIN · 2026 · EXAM MODE", the score, and the stamp as
  Results draws it (The stamp). The title speaks to whoever receives it: "Still
  learning", "Exam passed" or "A LA ESCUADRA". One square per player with its shirt number,
  **7 to a row** when a round has more than 10 (`shareColumns`), so a nation's 28 at most
  take 4 rows. A bigger squad gets more to a row, never more than 4 rows: 29 squares take
  8 to a row, and a club's 33 take 9. The same question and link close it.
- **The text:** "Escuadra · Spain · Exam mode", then the score and one 🟩 or 🟥 per player,
  then the link. No time, as the levels' text has none.
- **Levels keep their corner.** The stamp is the exam's, the graded test; levels are
  practice. During a round the corner already turns red on a miss.

### How to play

One tip on the first exam question: type 2 letters and pick the name, and the answers come
at the end. It is a new `TipScreen`, `'exam'`, shown once like the others.

## 2. Time on every level

- **Every Results screen shows the round's time** (m:ss; h:mm:ss from an hour), read by a
  screen reader in words. Levels and the exam alike.
- **A best is the highest score, then the fastest time for it.** An equal score in a
  faster time replaces the best; a lower score never does, however fast. Speed only counts
  once the answers are right, so tapping through quickly never earns a best.
- `BestScore` (`lib/bestScore.ts`) gains `ms?: number` and, for the exam, `total?: number`
  (the players asked, since a squad's size changes with the weekly sweep). Both are
  optional: a best from before 2.1.0 has no time, and the first round that equals it adds
  one. No storage migration.
- **Where it shows:** Results (time and best), Difficulty's rungs and focused card ("YOUR
  BEST · 9/10 · 1:42") and the Exam mode row. Home's Continue line shows no time: its text
  is at its length budget.
- An outdated best, and the three resets (`stores.md`), treat the time as they treat the
  score. Start over's sheet lists the exam's best beside the levels'.

## 3. Study's filters

Study's All / GK / DF / MF / FW pills are `FilterPill` from v0: about 28 pt tall, below the
44 pt tap target, filled with the 1.x indigo, with a hard-coded border width. The 2.0
redesign kept them (`2026-10-15-play-redesign-2-0-design.md`, Study). They become the team
picker's `PickerPill`: 40 pt inside a 44 pt target, hairline border, `ctaBg` when chosen.

- `PickerPill` gains an optional `count`, drawn in mono after the label, as the Clubs and
  Nations tabs draw theirs, and spoken after it ("Goalkeepers, 3").
- `FilterPill` is deleted, with the type styles only it uses. Study was its last user.
- The wider pills overflow the row's width. The row already scrolls sideways, and the
  partly hidden last pill shows that it does.
- Study's tip that rings the pills keeps its target.

## 4. A la escuadra, honoured

Drawn for a 23/23 exam at the design session. At the review (2026-12-07) the owner asked
for it on the levels' flawless rounds too.

- **The beats,** in order:
  - the strip fills, one segment every `segmentStagger` (40 ms);
  - the strike (`strikeTiming.excellent`) lands on the score's corner; on the exam the
    EXCELLENT stamp lands there instead (§1, The stamp);
  - **new:** the round's shirt numbers rise behind the score as an outlined wall in
    `success`, rows sliding in from alternate sides, and settle faint. It is drawn like
    Home's wall (`lib/numberWall.ts`, outlined SVG numbers), but enters once and then
    stands still, so it is no second ambient loop;
  - the circles pop in, `circleStagger` (40 ms) apart, then the actions rise.
- **Length:** about 2 s for a level's 10 and 3 s for an exam's 23 (3.4 s for the largest
  nation's 28, 3.8 s for the largest club's 33), against 1.2 s today. `resultsTimeline`
  times each beat from the strip's length.
- **Rules:** a tap skips to the end frame. Reduce Motion shows the end frame.
  With a screen reader on nothing plays and the score is announced. The wall is decorative
  and hidden from screen readers.
- **The waits move:** the rating prompt (`reviewPrompt`, #57) and a first Results' tips
  (`tips`) start waiting when the celebration ends, not at a fixed 1.2 s.
- **A written exception** to the 300 ms rule, owner approved 2026-12-07, goes in
  `design-tokens` beside the launch intro's, with its timings in `theme/tokens.ts`.
- **Only a flawless round.** On a level, a passed or failed round keeps today's motion and
  the share picture does not change. On an exam, a failed round keeps today's motion too,
  but a passed one's beats move to land after its strip has filled (the shift is
  `max(0, stripEnd(segments) - passBeat)`, with `stripEnd(n) = (n - 1) * 40 + 120`); and
  its share picture differs from a level's: more squares to a row past 10, and the stamp
  in place of the corner (§1, The stamp and Sharing an exam).
- **Screens:** `design/screens/` is re-captured, since the end frame shows the wall. The
  store listing keeps its submitted image of a flawless Results (`09-results-flawless`).

## 5. Build

An exam is a round in which every part offers every answer, found by typing instead of a
grid. The engine, the scoring and the no-partial-credit rule stay; the input is new.

| Piece                            | Change                                                                                                                                                                                                                                                          |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/questionEngine.ts`          | `buildExam({ squad, roster, clubs, nationalities, seed })`: every numbered member, shuffled. Each part's `options` is the whole pool (the squad's names, the four positions, every club or nationality) and `correctIndex` the subject's. Pure.                 |
| `lib/suggest.ts` (new)           | `suggest(query, options, labelOf, limit = 5)`: folding, word-start matching and ranking as §1 says. Pure.                                                                                                                                                       |
| `lib/bestScore.ts`               | `ms` and `total`; `nextBest` compares score, then time.                                                                                                                                                                                                         |
| `lib/scoring.ts`                 | `scoreKey` accepts `'exam'`: `${squadId}:exam`.                                                                                                                                                                                                                 |
| `stores/session.ts`              | A round's level is `Level \| 'exam'`. `answerPart(null)` is Don't know and ends the player.                                                                                                                                                                     |
| `stores/progress.ts`             | `recordScore` takes the time and, for the exam, the total. `lastPlayed.level` may be `'exam'`.                                                                                                                                                                  |
| `app/play/[squadId]/exam/` (new) | The exam's question screen and Results. The level screens are already 618 and 861 lines, so they get no exam branches. Shared pieces are reused: banner, progress, Back, the clock, Results' player cards and credits.                                          |
| `components/ExamInput.tsx` (new) | The field, the strip (names, clubs, nationalities, or the position chips) and Don't know.                                                                                                                                                                       |
| `components/ExamModeRow.tsx`     | Pressable, with the best and its stamp.                                                                                                                                                                                                                         |
| `components/PickerPill.tsx`      | `count`. `FilterPill` deleted.                                                                                                                                                                                                                                  |
| `theme/tokens.ts`                | `resultsTimeline` times §4's beats from the strip's length, with the wall's beat. `reviewPrompt` and `tips` count from the celebration's end.                                                                                                                   |
| `components/ResultsHeader.tsx`   | Results' head, one shared piece on both Results screens: the wall (`lib/numberWall.ts` rows from the round's numbers), the score with its strike or, on an exam, its stamp, the title, the verdict, the time box. The circles are `RosterCircles`, also shared. |
| `lib/resultsView.ts`             | The pass mark for any round length. The exam's state is `resultTier`'s, so it has `passed`. `resultStamp(level, tier)`: the exam's stamp, null for a level.                                                                                                     |
| `components/ExamStamp.tsx` (new) | The stamp: its word, colour and tilt, landing or at rest. Results, the share picture and Difficulty's Exam mode row draw it, each hung with `StampOver`.                                                                                                         |
| `lib/celebration.ts`             | `beats` gains `stamp`, when the exam's stamp starts to land; a fail's `end` waits for it.                                                                                                                                                                       |
| `lib/shareResult.ts`             | A round's level is `Level \| 'exam'`: the exam's header, eyebrow and passed title.                                                                                                                                                                              |
| `components/ShareCard.tsx`       | 7 squares to a row past 10 (`sizes.shareCard`), and the exam's stamp in place of the corner.                                                                                                                                                                    |

- **No new dependency.** React Native's `TextInput` and `KeyboardAvoidingView` do it.
  `app.json` changes only its version. The field sets autocorrect, auto-capitalise,
  spell-check and autofill off. Gboard autocorrects anyway, so on Android the field
  asks for the visible-password keyboard, which it leaves as typed (device pass,
  2026-12-08).
- **Text size:** the strip and its chips stop at `fontScaleCap.display`, as a pinned bar's
  text does (`design-tokens.md`). Results' list grows and scrolls.
- **Screen readers:** the field is labelled by the part asked. The number of suggestions
  shown is announced as it changes. Each suggestion is a button.
- **Rules updated in the same PR:** `quiz.md` gets Exam mode's prompt and parts and its
  typed answering. Levels 1–3 stay tap-only, and the team picker's search stays the other
  exception. `stores.md` gets the best's time.
- **In-flight overlap:** `docs/sweep-changelog-counts` (local, no PR) edits `CHANGELOG.md`
  and `docs/release.md`. `sweep-294-local` edits `types/squad.ts`. Whichever lands second
  rebases.

## 6. Statistics, About and the stores

Exam rounds are reported, so what leaves the device changes: a disclosure review, shipped
in the store build (guardrail 4).

- `round.started`, `round.completed` and `round.left`: `level` gains the value `'exam'`
  (the contract allows adding a value). `round.completed` gains `total` (players asked) and
  `dontKnow` (how many were answered Don't know), on exam rounds only. `round.left` gains
  `total`. On a Don't-know player, the part it was pressed on and every later part count in
  `missedName`, `missedPosition` and `missedClubOrNationality`.
- `source`: an exam from Difficulty is `'ladder'` ("the team's screen" in About), and Retake
  is `'retry'`. No new value.
- `tips.closed`: `screen` gains `'exam'`.
- `result.shared`: `level` gains `'exam'` (2026-12-08). No new property: the team and the
  squad give the total. About's "a result was passed to your phone's share menu, with the
  team, …, the level, the score …" stays word for word, since the same paragraph already
  counts an exam as a level for a round finished or left (owner, 2026-12-08).
- **Time adds nothing new:** `seconds` already goes with every round, and best times stay on
  the device. An exam's is capped at an hour, not a level's 10 minutes, since an exam often
  runs past 10: it adds values to `seconds`, with the same meaning, and About's "roughly how
  long it took" still holds.
- **Nothing typed is ever sent.** About already says statistics never include "your answers
  or anything you type"; that stays true. `lib/__tests__/telemetryEvents.test.ts` pins the
  allowlist, and every new property is a number or an enum value.
- **Photos load as the exam starts** (owner, 2026-12-08). An exam fetches every player's
  photo as it starts, as a level round does (`useRoundPhotoPrefetch`), though its questions
  show none. Its Results show the players missed (every player on a flawless exam), so
  loading their photos there would tell Wikimedia which ones they were. About's privacy paragraph ("a round's photos when
  the round starts") stays as published. Its credits line changes from "for the whole
  round" to "for every photo the round showed".
- **About** (`en.about`, and every catalog's): the statistics paragraph names exam rounds,
  the players asked and the Don't knows. The storage paragraph reads "your best score, and
  its time, for each team, difficulty level and Exam mode". The count stays twelve.
- **The privacy pages** get a new folder: `POLICY_VERSION` `'2.1'`, `POLICY_DIR`
  `privacy/2.1/`, named for the first version it applies to, as `privacy/2/` is for 2.0
  (`privacy/3/` would read as version 3; owner, 2026-12-08). The 2.0 folder's applies line gains its upper bound (`scripts/privacy-pages.ts`).
- **The data dictionary** (`2026-10-26-telemetry-2-0-design.md`) gets the new value and
  properties.
- **`store/declarations.md`** is checked against the new statistics, and changed if
  Apple's or Google's answers change. **`store/app-review-notes.txt`** gets Exam mode in its
  walkthrough.

## 7. Release prep in the PR

The PR carries everything the cut would otherwise do for this version, so the cut is
branch, store-build, paste, submit and tag (`docs/release.md`, Cut a release):

1. `app.json` at 2.1.0 (step 1).
2. `CHANGELOG.md`'s `## [2.1.0] - Unreleased`: Exam mode; time and best time; Study's
   filters; the a la escuadra celebration (step 3).
3. The store listing, with the `escuadra-store-listing` skill (step 4): What's new in all
   five languages and an Exam mode line in the description. **The listing screenshots stay
   as they are**, so the cut skips step 7's capture of every language. An exam screenshot
   can come with a later listing change.
4. About in all five catalogs and the privacy pages' new folder (step 5). The pages are
   generated outside the repo, their diff goes in the PR body, and they reach `gh-pages`
   after merge on the owner's OK.
5. `design/screens/` regenerated (`design-handoff.md`).

Every new or changed text, in every language, goes to a native-speaker review until clean,
and meaning changes go to the owner. The PR merges only after every sign-off, so the plan
drafts About and the listing first and the reviews run while the code is built.

## 8. Working without an issue

Small changes, since this is an experiment:

- **`CLAUDE.md`:** scope may also live in "an approved spec in `docs/superpowers/specs/`".
  Where an issue settles scope or changes a product guardrail, an approved spec does too.
- **`CHANGELOG.md` convention:** a PR aimed at a version writes its own line under that
  version's Unreleased section. The header's "not listed: its milestone is" changes to
  match.
- **`docs/release.md`, Cut a release:** step 3 checks the section against the milestone's
  PRs rather than writing it. Steps 1 and 4 note that a version's PR may already have done
  them. "A version in progress: its milestone and its release issue" also names the spec.
- **Milestone `v2.1.0`**, created, holding the PR. Branch `feat/exam-mode`, commits citing
  the PR number only.
- **The issue-runner skill is unchanged:** it runs work that starts from an issue. Here the
  plan carries the finish list: `npm run check`, `design/screens/`, rules, review shots
  (`review-shots.ts`), and a device checklist in the PR body.

## 9. Testing

- **Unit tests** for the pure pieces: `buildExam` (every numbered member once, free agents
  with two parts, pools whole, deterministic per seed); `suggest` (folding, each mapped
  letter, word starts, multi-word queries, the 2-letter floor, ranking, the limit);
  `nextBest` (score then time, outdated, a time-less old best); the exam's Results view
  (misses first, Don't know rows); the celebration's timeline for 10 and for 23 segments,
  and the wall's rows from a round's numbers; the telemetry allowlist; the pass mark for
  10, 15, 23 and 28 and the exam's three states; the exam's stamp for each state, none on
  a level, and its beat (on a pass, at the strike; on a fail, after the strip); the
  exam's share text and picture view (header, eyebrow, the three titles, the stamp, 7 to a
  row).
- **The progress store test** keeps `INITIAL` and the resets covering the exam key.
- **Catalog, budget and About-hash tests** move with the new copy (`i18n.md`).
- **On devices,** an iPhone and an Android phone (`docs/device-testing.md`), since a web
  build cannot show the keyboard: the keyboard through a whole exam, as proposal 3 settles
  it; the strip
  sits above it on both platforms; Return answers only with one name shown; Don't know;
  VoiceOver and TalkBack read the field and the suggestions; the largest text size; Reduce
  Motion on the reveal; a flawless level round and a flawless exam (the celebration plays
  once, a tap skips it, Reduce Motion and a screen reader get the end frame, the rating
  prompt waits for it).

## 10. The design session

After this spec is approved, the canvas draws:

- The exam question: number and banner, the field, the strip with names, with clubs, with
  the position chips, no matches, Don't know, and progress.
- The reveal: the score block, a missed player, a Don't-know player, a right one, the 23/23
  page and a level's 10/10.
- Difficulty's Exam mode row, played and not, and the rungs and focused card with a time.
- The levels' Results with time and best.
- Study's filter row with the picker's pills.

Both themes. The final English text and its `≤ N chars` budgets are settled on the canvas.
Translations follow from that text.

**The canvas:** [Escuadra 2.1 · Exam mode](https://claude.ai/artifact/9RNiBW3Ns7L5DXHasLTyrW),
a Design canvas private to the owner, drawn on 2026-12-07 from this spec, the 2.0 tokens
and Spain's squad. The Claude Design connector refused its login that day, so it was drawn
as an artifact canvas rather than on the 2.0 handoff canvas. Every artboard has a dark and
light Theme tweak. The canvas's last row holds four of today's screens from
`design/screens/` (a question, Difficulty and Results a la escuadra, Study), and every
artboard takes the app's sizes and colours from `theme/tokens.ts` and those screens.

**The owner's first review (2026-12-07)** asked for four changes, all now on the canvas:

- **The team's bands are vertical.** They come from `bannerBands` on the exam's banner and
  hero, and on the reveal's cards and circles (`team-identity`). Only a nation's flag
  image, beside the name on Difficulty, keeps its own orientation.
- **Difficulty's a la escuadra state:** proposal 12.
- **The 23/23 page, honoured and animated:** proposal 11.
- **Study's position pills:** the board's pill row had collapsed to nothing, so the board
  showed only the cards. It now shows the pills (proposal 10).

**Sealed on 2026-12-07,** except proposal 3, which the owner sealed on 2026-12-08. The owner
approved every other proposal below as drawn, and widened proposal 11's celebration to the
levels' flawless rounds (§4). The canvas draws that too, on a level 1 round.

**Sharing an exam** (§1) is not on the canvas. It reuses the levels' share design (2.0),
and the owner approved it on 2026-12-08 from today's `design/screens/`. **The stamp** (§1)
the owner asked for in the PR's review the same day, and chose from a mockup of the three
stamps beside the score: in place of the corner, on Results and on the picture. The owner
kept it as built on 2026-12-08, from the PR's captures: over the score's `/N`, 13 pt, and
the picture's 8.5 pt exception for the two 13-letter words. On 2026-12-09 the owner asked
for the stamp on Difficulty's Exam mode row too, "a bit transparent", and chose its place
from a mockup of three drawn on the real screen: over the best, in the row's top padding.

Sealed on the canvas:

1. **Question layout:** shirt number and the three part chips side by side on the team
   banner, then the part's heading, the field with **Don't know beside it**, and the
   suggestions as a list of up to 5 rows above the keyboard. Progress is "7/23" plus a
   continuous bar, since 23 segments would be too thin to read.
2. **The chips stay neutral:** a given answer shows as plain text, never green or red,
   until Results.
3. **The keyboard during the position part stays up,** as drawn: the field reads "Pick a
   position below" and ignores typing, and the four positions appear as a 2×2 grid. The
   alternative let the keyboard drop for the chips and come back for the club, once per
   player. The owner used both on an iPhone and an Android phone (2026-12-08) and kept the
   keyboard up. The switch that held both is gone.
4. **Club ranking:** clubs that match rank by how many players in the bundled data play
   there, then A–Z, so "re" gives Real Madrid, Rennes, Real Betis, Real Sociedad, Red Star
   Belgrade. Names and nationalities rank A–Z. This refines §1's ranking for clubs.
5. **The club pool leaves out values that are not clubs.** The data has "Retired" as a club
   for 2 players. The plan checks the pool for others.
6. **Fewer than 2 letters, and no match,** each show a dashed note where the list goes:
   "Type 2 letters" and "No one in the squad matches …", "Check the spelling, or tap Don't
   know."
7. **The reveal:** score, then TIME and YOUR BEST in mono, then one bar segment per player.
   Misses come as cards with the photo (team bands when there is none) and one row per
   part, a wrong part followed by "you: …". Don't know is one row. The right players come
   as compact rows (number, name, position · club, a tick). Then Retake exam, Study this
   squad, and Photo credits.
8. **Difficulty:** each cleared rung shows its time beside the score. The focused card's
   line reads "YOUR BEST · 8/10 · 1:42". The Exam mode row becomes a solid, tappable row
   with the best score and time, or "NOT TAKEN YET", and a chevron.
9. **Level Results:** TIME and YOUR BEST in a box under the verdict.
10. **Study:** the position filters become the picker's 40 pt pills, the active one in
    `ctaBg`, with the count after the label. The last pill runs off the edge.
11. **An exam a la escuadra (23/23)** opens Results with §4's celebration, about 3 s:
    - the strip fills, 40 ms a segment;
    - the strike (`strikeTiming.excellent`) lands on the score's corner;
    - the squad's shirt numbers rise behind the score as an outlined wall in `success`,
      drawn like Home's number wall, and settle;
    - the 23 circles pop in, 40 ms apart, and the actions rise.

    Then:
    - **Words:** "A LA ESCUADRA", the verdict "Spain · 2026, exam mode. All 23, from the
      shirt numbers alone.", TIME with a NEW BEST tag, and BEFORE with the old best.
    - **Actions:** Pick another squad first, then Study this squad and a Retake button.
    - **Rules it keeps:** a tap skips the celebration, Reduce Motion shows its end frame (the
      canvas's Motion tweak), and it never plays with a screen reader on.

    Approved as a written exception to the 300 ms rule (§4).

12. **Difficulty a la escuadra:** a current 10/10 on the last level turns the focused card
    green, as today. A current 23/23 turns the Exam mode row green the same way: outline,
    icon, score and "A LA ESCUADRA".

## Not in this version

- **A countdown.** If one comes, revisit a one-time "Later": a player sent once to the end
  of the queue, with only an answer or Don't know the second time. With a clock, leaving a
  player for later becomes a way to manage time; without one it only lets the suggestions
  seen in between prompt the answer.
- An exam screenshot in the store listing.
- A stamp on the levels (§1, The stamp).
- Resuming an exam after the app is killed.
