# Escuadra — screens, as they are today

This folder is the handoff surface between the Escuadra app and its Claude
Design project. **The repo is the source of truth.** This file is regenerated
from the app, not edited to describe an intention.

`tokens.ts` and `brand.ts` re-export the app's real definitions — they are not
copies. `screens/*.png` are captured from the running app by `npm run shots`.

Every screen is captured twice, once per shipped theme: the unsuffixed files
are dark, and their `-light` counterparts are the same screen in the light
palette. Dark keeps the plain filenames because it remains the app's default
identity, and because stable names let a capture be diffed against the
previous turn's.

## About the screenshots

They are **web-rendered, not device truth.** `react-native-web` is close but
not identical to iOS:

- Safe-area insets are zero on web, so top and bottom padding reads
  differently than on an iPhone.
- Font hinting and rendering differ.
- Haptics are a no-op and the splash screen does not exist.

Good enough to judge structure and hierarchy. **Not** good enough to judge
exact spacing from. Whether this fidelity is sufficient is an open assumption
being tested on this iteration.

A sibling `store/` profile captures the same screens at 1320×2868, Apple's
6.9" App Store listing size, via `npm run shots:store`. A `play/` profile
captures them again at 1080×1920 (9:16) as JPEGs, Google Play's
promotion-eligible phone screenshot size, via `npm run shots:play`. Neither
takes the launch intro or the How to play tips, which are not listing shots,
and no shot in them shows a tip. Both are
gitignored rather than committed — neither is part of this handoff surface,
just listing artefacts, regenerated when the paste sheet marks the images _paste_
(`docs/release.md`, Cut a release, step 7) — but the same web-rendered,
not device truth caveat above applies to them too, arguably more: a store
listing represents the real app to a prospective player more directly than a
design handoff does.

`npm run gen:play-assets` writes two more Play listing assets into `play/`
that aren't screen captures at all: `icon-512.png` (the shipped app icon
resized to Play's 512×512) and `feature-graphic.jpg` (1024×500, rendered from
the dedicated `app/store/feature-graphic.tsx` route — nothing like it exists
for iOS).

## Invariants

**Anything not on this list is open for redesign. Everything on it must
survive.** Each entry says what the behaviour is and why it exists, so a
deliberate constraint is distinguishable from an accident.

1. **Player photos fill the top of the question screen**, hotlinked from
   Wikimedia Commons, behind the shirt number. With no freely licensed photo,
   or while it loads, the team's colours and the number show. Each photo's
   credit — who to credit, licence, "cropped" — sits in muted text under the
   action button, always visible; Results and Study list every credit in a
   sheet behind "Photo credits · N".
2. **No club crests, badges, logos or shield shapes. Ever.** Trademark
   exposure. Clubs are identified by text and colour, drawn as banded
   rectangles — the same marker shape used for national flags. National
   flags are not covered by this rule — flags carry no trademark — and are
   used deliberately as the nation identity marker; the rendering is unified
   under one `TeamMarker` concept for both kinds.
3. **Levels 1 to 3 answer by tap only.** Option cards and chip selectors are the
   entire input vocabulary there: typing player names on a phone is the worst possible
   version of a quiz you take in short bursts. The team picker's search field narrows a
   list, which is not answering. Exam mode is the one place that takes typing: one field
   with a suggestion list for a name or a club, position chips for the position, and a
   Don't know for any part, because it asks with no options to recognise.
4. **Never hardcode a colour, spacing value or font size** — everything comes
   from the tokens in `tokens.ts`. Team identity colour is real-world fact
   about a specific club or nation, not a design choice, and is exempt.
5. **Every animation stays under 300 ms**, with three approved exceptions: the
   launch intro (about 1.2 s, once per cold launch), Home's slowly drifting wall
   of shirt numbers, and the celebration as Results opens (a flawless round's runs longer, longest for an exam's
   23, and a touch skips it to its end frame). The app is played in
   fast repetitive bursts; slow transitions become infuriating by question six.
   Under Reduce Motion, views appear with no entering animation, and the number
   wall stands still.
6. **Every part fits without scrolling at 360×640.** A scroll remains for large
   text sizes, so no option is ever out of reach.
7. **On levels 2 and 3, asking stops once a part is answered wrong.** The
   question is already lost; continuing to ask wastes the player's time.
8. **Per-part verdicts show the real result.** A part must never show a right
   verdict it did not earn: a green tile, a green slot or a check. An earlier
   version did, and it made the feedback untrustworthy, which is fatal for a
   study tool.
9. **No partial credit.** A level-2 or level-3 question is one scored unit,
   correct only when every part is right. The progress bar counts questions,
   not parts, so all three levels read 1..10.
10. **Results screen CTAs differ** by pass/fail and by whether the level
    ceiling has been reached. A fail's main button retries; a pass plays the
    next level, or at level 3 chooses a different team, with retry as an icon.
    Study this squad is always the second action, and the close button always
    chooses a different team.

## Screens

Eleven routes (each results route renders two distinct states, ordinary and
flawless — see below). Route, file, and what it does.

| #   | Route                             | File                                     | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| --- | --------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | `/`                               | `app/index.tsx`                          | Home (#181). The number wall: four rows of outlined shirt numbers drifting in alternate directions (still under Reduce Motion), under the top bar's mark, wordmark and Settings gear. 'KNOW EVERY NUMBER.', then for a returning player Continue (flag or marker, CONTINUE {TEAM}, the level Difficulty will offer next as LEVEL n · BEST x/10 with OUTDATED when it is, or LEVEL n · NOT PLAYED YET, or A LA ESCUADRA once every level is cleared and the last is 10/10; a play circle; it opens the team's Difficulty) and a row of starred teams as round buttons with All teams ›; on first run START TRAINING to the picker and the star hint.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 2   | `/about`                          | `app/about.tsx`                          | About. Legal/attribution copy, data and image credits, with a Licences row that opens the Licences page, and the privacy section (photos, usage statistics, updates). No switches and no version line: both are on Settings.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 3   | `/team-picker`                    | `app/team-picker.tsx`                    | Team picker, one scrolling page: a round back button and the squad count, `PICK YOUR SQUAD`, a search field, Clubs / Nations tabs with their counts, and league pills on Clubs and confederation pills on Nations. Clubs are a plain A–Z list under a mono caption (`ALL CLUBS · 96`); Nations are grouped under big letter headings, with the caption `ALL NATIONS · A–Z` beside the first letter and a letter rail on the right edge. The screen opens on the tab of the newest starred team, or on Clubs when no team is starred. A row is the marker, the name, and either `LEVEL n` over the best score (`7/10`, green at 10/10) or a chevron when not played. Above either list, `YOUR SQUADS`: the tab's starred teams in a card, newest first, whatever pill is picked, hidden while a search is typed. On first open, the How to play layer (#183): a scrim with a cut-out and ring round one control, an arrow, `HOW TO PLAY · i/n`, a heading, a line, dots, Next or Got it, and Skip tips top left; it shows once per screen and Skip ends the tips everywhere.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 4   | `/team/[squadId]/difficulty`      | `app/team/[squadId]/difficulty.tsx`      | Difficulty. The team's bands full bleed under a veil, with back and the Your squads star (outlined, filled once starred), the flag or marker, the name, and a mono line (league or NATIONAL TEAM · season · players). THE LADDER: cleared levels compact with their best and, once it has one, the time it was set in (A LA ESCUADRA at 10/10, else CLEARED), the focused level a card with the escuadra corner, its best and time or NOT PLAYED YET, the description and PLAY LEVEL n, locked levels with SCORE 8/10 ON Ln. When the focused level is a current 10/10 (every level cleared, the last a la escuadra), the card's outline, corner and status line turn green and the status reads A LA ESCUADRA · 10/10. A best set before the squad's last update is grey with a clock and OUTDATED (BEST n/10 · OUTDATED on the card), and never green, and a line under THE LADDER reads Squad updated … Grey scores are from before. Exam mode under it, beside the ladder: its best and time (green and A LA ESCUADRA at a full exam) under a small, faint stamp of the exam's word (FAILED, PASSED or EXCELLENT, grey once outdated), or NOT TAKEN YET, with a chevron; it opens the exam. A pinned footer (#197) under a fade: Study as an outline pill and, once the squad has a best score, a round eraser button beside it that opens the Start over sheet; then Updated … · Wikipedia. On first open, the How to play layer (#183): a scrim with a cut-out and ring round one control, an arrow, `HOW TO PLAY · i/n`, a heading, a line, dots, Next or Got it, and Skip tips top left; it shows once per screen and Skip ends the tips everywhere. |
| 5   | `/team/[squadId]/study`           | `app/team/[squadId]/study.tsx`           | Browsable squad: back, Hide names and a cards/list toggle; the team's banner, "Squad" and a count; position filters with counts; every player in shirt-number order as photo cards or a list. Hide names covers each name. Photo credits end the list, each photo named by shirt number and player name, or by shirt number alone while Hide names is on. On first open, the How to play layer (#183): a scrim with a cut-out and ring round one control, an arrow, `HOW TO PLAY · i/n`, a heading, a line, dots, Next or Got it, and Skip tips top left; it shows once per screen and Skip ends the tips everywhere.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 6   | `/play/[squadId]/[level]`         | `app/play/[squadId]/[level]/index.tsx`   | A question. The photo (or the team's colours) fills the top; the shirt number with the escuadra corner, the slot chips that spell out the player, the prompt, a grid of answers and the footer sit in the thumb zone. A right answer moves on by itself; a miss waits. On the first question of the first round at each level, before any answer, the How to play layer (#184): two tips at level 1 (the number and its clues, then the answers), one at levels 2 and 3 (the parts).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 7   | `/play/[squadId]/[level]/results` | `app/play/[squadId]/[level]/results.tsx` | The round's result: close (a different team), the team and level, share; the score with the escuadra corner, the tier's title and verdict, the time box (this round's TIME and YOUR BEST, or NEW BEST over BEFORE), the round strip, numbered by shirt; the missed players as snapping photo cards, or a 10/10's ten in circles; the actions; the share sheet. A 10/10 celebrates for about 2 s: the strike, then the round's shirt numbers rising behind the score; a touch skips it to its end frame. About 1.2 s after the first Results ever, the How to play layer (#184): the misses, then again or next.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 8   | `/settings`                       | `app/settings.tsx`                       | Settings. Back and title, then Play (Language row opening the language sheet, Appearance as Match phone / Dark / Light, Vibration), Privacy (the usage-statistics switch), Support (Rate), About (About Escuadra, Privacy, Licences: each opens a page) and Your data (#197: Clear all scores, in red, with the count of stored scores, and Reset Escuadra, in red; each opens a confirmation sheet), over the version line.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 9   | `/licences`                       | `app/licences.tsx`                       | Licences, opened from Settings or from About's credits. Back and title, a note that the texts stay in English, then the country names' Unicode notice (open), the fonts, and every package and native library the app ships, in one list, each a tap from its full text.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 10  | `/play/[squadId]/exam`            | `app/play/[squadId]/exam/index.tsx`      | Exam mode, a question. No photo and no options: the shirt number with the escuadra corner on the team's bands, beside slots for the player's name, position and club (a player with no club is asked two parts); the prompt with its `1/3` part counter; one field with a Don't know beside it. Typing a name, a club or a nationality lists matches under the field as rows, a tap picks one; in the position part the field stays, reading Pick a position below, and four chips, GK, DF, MF and FW, take the list's place. Nothing says right or wrong on the way; the verdicts wait for Results. The bar and the `n/23` pill count players. On first open, the How to play layer (#183) round the field.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 11  | `/play/[squadId]/exam/results`    | `app/play/[squadId]/exam/results.tsx`    | The exam's result: close, `Spain · Exam mode`, share; the score out of the squad with a tilted stamp over its `/N`, where a level's corner is (a violet PASSED stamp on a pass, `EXAM PASSED`; a red FAILED stamp on a fail, with `Score n/N to pass.`; a green EXCELLENT stamp on a flawless exam), the title, the time box, one strip segment per player; the misses as cards with every part (what you answered under `you:`, or Don't know, in red; the right answer plain), then the right players as rows; `RETAKE EXAM` as the main button, `Study this squad` beneath, and the photo credits. A flawless exam is a la escuadra with the same celebration as a level's, longer for its 23, and the players in circles in place of the lists; its main button is `Choose different team`, with retake an icon beside Study. The share sheet is a level's, learning the exam: the picture under the team's bands with `EXAM MODE` in its eyebrow, the same stamp over its `/N` and the squares 7 to a row, and the text.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

The launch intro (#182) is not a route. It overlays every route on each cold
launch: the strike, about 1.2 s, then its lockup docks into Home's top bar as
Home rises in (over any other screen, a fade); a tap skips it, and it never
plays with a screen reader on. `00-launch-intro` is its end
frame as Reduce Motion shows it: the mark with its trail, "escuadra" and "A LA ESCUADRA". It is captured
under emulated Reduce Motion, which holds that frame still.

## Captures

| File                                          | Screen                                                                     |
| --------------------------------------------- | -------------------------------------------------------------------------- |
| `screens/00-launch-intro.png`                 | Launch intro, end frame (Reduce Motion), see above                         |
| `screens/01-home.png`                         | Home, first run                                                            |
| `screens/01e-home-returning.png`              | Home, returning: Argentina to continue, three starred nations              |
| `screens/01f-home-outdated.png`               | Home, returning with an outdated best and nothing starred                  |
| `screens/01a-about.png`                       | About                                                                      |
| `screens/01c-settings.png`                    | Settings                                                                   |
| `screens/01c-settings-end.png`                | Settings, ending with Your data; Clear all scores muted (no scores stored) |
| `screens/01c-settings-language.png`           | Settings — language sheet                                                  |
| `screens/01g-settings-your-data.png`          | Settings, scrolled to Your data, with scores stored                        |
| `screens/01h-settings-clear-scores.png`       | Settings — Clear all scores sheet                                          |
| `screens/01i-settings-reset.png`              | Settings — Reset Escuadra sheet                                            |
| `screens/01d-licences.png`                    | Licences                                                                   |
| `screens/02-team-picker-clubs.png`            | Team picker, Clubs                                                         |
| `screens/03-team-picker-nations.png`          | Team picker, Nations                                                       |
| `screens/03b-team-picker-nations-jump.png`    | Team picker, Nations, jumped to S                                          |
| `screens/03c-team-picker-nations-uefa.png`    | Team picker, Nations, UEFA                                                 |
| `screens/02b-team-picker-clubs-starred.png`   | Team picker, Clubs, with Your squads                                       |
| `screens/02c-team-picker-tip-1.png`           | Team picker, How to play, step 1 of 2                                      |
| `screens/02c-team-picker-tip-2.png`           | Team picker, How to play, step 2 of 2                                      |
| `screens/03d-team-picker-nations-starred.png` | Team picker, Nations, UEFA, with Your squads                               |
| `screens/04-difficulty.png`                   | Difficulty ladder, a newcomer (club)                                       |
| `screens/04b-difficulty-nation.png`           | Difficulty, a nation part way up, outdated                                 |
| `screens/04g-difficulty-start-over.png`       | Difficulty — Start over sheet                                              |
| `screens/04c-difficulty-cleared.png`          | Difficulty, a club with every level cleared                                |
| `screens/04d-difficulty-starred.png`          | Difficulty, a starred nation                                               |
| `screens/04e-difficulty-escuadra.png`         | Difficulty, every level cleared and the last a la escuadra                 |
| `screens/04f-difficulty-tip-1.png`            | Difficulty, How to play, step 1 of 3                                       |
| `screens/04f-difficulty-tip-2.png`            | Difficulty, How to play, step 2 of 3                                       |
| `screens/04f-difficulty-tip-3.png`            | Difficulty, How to play, step 3 of 3                                       |
| `screens/05-study.png`                        | Study, cards                                                               |
| `screens/05-study-list.png`                   | Study, list                                                                |
| `screens/05-study-hidden.png`                 | Study, cards with Hide names on                                            |
| `screens/05b-study-tip-1.png`                 | Study, How to play, step 1 of 2                                            |
| `screens/05b-study-tip-2.png`                 | Study, How to play, step 2 of 2                                            |
| `screens/06-question-l1.png`                  | Question, level 1                                                          |
| `screens/06b-question-l1-tip-1.png`           | Question, level 1, How to play, step 1 of 2                                |
| `screens/06b-question-l1-tip-2.png`           | Question, level 1, How to play, step 2 of 2                                |
| `screens/07-question-l2.png`                  | Question, level 2                                                          |
| `screens/07b-question-l2-tip.png`             | Question, level 2, How to play                                             |
| `screens/08-question-l3.png`                  | Question, level 3 — club part                                              |
| `screens/08-question-l3-nationality.png`      | Question, level 3 — nationality part                                       |
| `screens/08b-question-l3-tip.png`             | Question, level 3, How to play                                             |
| `screens/09-results.png`                      | Results — failed round                                                     |
| `screens/09b-results-tip-1.png`               | Results, failed round, How to play, step 1 of 2                            |
| `screens/09b-results-tip-2.png`               | Results, failed round, How to play, step 2 of 2                            |
| `screens/09-results-passed.png`               | Results — passed, 9/10                                                     |
| `screens/09c-results-tip-pass.png`            | Results, passed round, How to play, step 2 of 2                            |
| `screens/09-results-flawless.png`             | Results — a la escuadra, 10/10                                             |
| `screens/09-results-share.png`                | Results — share sheet, Image                                               |
| `screens/09-results-share-text.png`           | Results — share sheet, Text                                                |
| `screens/09-results-share-flawless.png`       | Results — share sheet, a la escuadra                                       |
| `screens/09-results-credits.png`              | Results — photo credits sheet                                              |
| `screens/10-exam-question.png`                | Exam mode, a question: the suggestions showing under "pe"                  |
| `screens/10-exam-position.png`                | Exam mode, the position chips, after a name is picked                      |
| `screens/10-exam-results.png`                 | Exam mode, Results — passed, with misses, one of them Don't know           |
| `screens/10-exam-results-failed.png`          | Exam mode, Results — failed, with the red FAILED stamp                     |
| `screens/10-exam-results-share.png`           | Exam mode, Results — share sheet, Image                                    |
| `screens/10-exam-results-share-text.png`      | Exam mode, Results — share sheet, Text                                     |
| `screens/10-exam-results-flawless.png`        | Exam mode, Results — a la escuadra, 23/23, at its end frame                |
| `screens/10-exam-results-share-flawless.png`  | Exam mode, Results — share sheet, a la escuadra                            |

The four team picker captures are a fresh install, so no row has a score: every row
ends in a chevron. `02-team-picker-clubs.png` is Clubs with All picked: the caption
`ALL CLUBS · 96` over banded markers, A to Z by name. `03-team-picker-nations.png` is
the Nations tab at the top with the All pill picked: the `A` heading in the accent colour
with the caption `ALL NATIONS · A–Z` beside it, flags at their true shape, and the rail
beside the first heading, every letter that has a group shown and `A` accented.
`03b-team-picker-nations-jump.png` is a tap on the rail's `S`, with `S` at the top and
accented in both the heading and the rail, which has ridden up to the screen's centre.
`03c-team-picker-nations-uefa.png` is Nations with UEFA picked: the caption `UEFA · A–Z`
beside the `A`, only UEFA's nations, and a rail of only their letters.

`02b-team-picker-clubs-starred.png` and `03d-team-picker-nations-starred.png` come after
Real Madrid, Barcelona, Spain and Armenia are starred, Armenia last by a tap on its star
(`04d-difficulty-starred.png`, the star filled). Each tab shows its own two under the
starred `YOUR SQUADS` caption, in a card, newest first; on Nations UEFA is picked and
Spain and Armenia still show, as the group ignores the pills. Armenia carries its
seeded level 3 score in the card as in the list, grey under a clock and `OUTDATED`: its
scores are seeded with a date before its squad's last update (#180). Real Madrid
carries an exam best alone, `EXAM MODE` over `19/` its squad's size: a team played only
in Exam mode shows that best, the step above level 3.
`04b-difficulty-nation.png` shows the same on Difficulty: levels 1 and 2 compact and
grey with `OUTDATED`, level 3's card reading `BEST 6/10 · OUTDATED`, and the
`Squad updated …` line under `THE LADDER`. `04c-difficulty-cleared.png` is Liverpool's
scores on its current squad, so in colour, each with the time it was set in (`1:11`, `1:58`, and
`YOUR BEST · 8/10 · 2:22` on the focused card), and Exam mode's row with a best, `24/31` and
`5:12`, under a faint red FAILED stamp (25 passes). `04e-difficulty-escuadra.png` is Arsenal's the same way, with a full exam: the Exam mode row's
outline and clock turn green with `A LA ESCUADRA`, under a faint green EXCELLENT stamp. The other captures seed bests with no time, so show none.
The 04b and 04c captures show the footer's round eraser beside
`STUDY THIS SQUAD`, which a squad with no score (`04-difficulty.png`) does not.
`04g-difficulty-start-over.png` is a tap on Armenia's eraser: the sheet rises over a
dimmed Difficulty with `START ARMENIA OVER?`, a line, `CLEARS` over a row of its best
scores (`L1 10 · L2 8 · L3 6`) and a red `START OVER` button (dark text in dark, white in
light), with a close × and no Cancel.

`01g-settings-your-data.png` is Settings scrolled to the end with nine scores stored on
three teams: the `YOUR DATA` card with `Clear all scores` and its count, and
`Reset Escuadra`, both labels red. `01h-settings-clear-scores.png` is a tap on the first:
`CLEAR ALL SCORES?`, a line, `CLEARS` (best scores, `9 · 3 teams`), `KEEPS` (starred
teams and every setting) and a red `CLEAR 9 SCORES` button.
`01i-settings-reset.png` is a tap on the second: `RESET ESCUADRA?`, a line, `CLEARS` as
a list (scores and Continue, starred teams, language, appearance, vibration and Study
view, How to play tips, cached player photos), `KEEPS` (the usage-statistics choice) and
a red `RESET ESCUADRA` button. No capture taps a confirm button.

Question captures carry real Commons photos, each credited on screen by the
line under the footer; a capture waits for its images to load. Each opens on a seed
whose first player has a photo (Lamine Yamal at level 1, Pedri at levels 2 and 3, and
Kylian Mbappé on the nationality shot); the round seed the other captures use opens
on a player with none, which would show the team's colours and no credit.

All four question screens share one layout, top to bottom. The photo fills the
top edge to edge, with the round's progress bar, the close button, the team's
name with its vertical banner and the level, and the score pill floating over
it. The shirt number, large, with the escuadra corner beside it, sits over the
photo's lower edge on its own ground (dark in dark, near-white in light), so it
stays legible over any photo. Under it come the slot chips, one per thing the
player must name or is told; the prompt in the display face, with a `1/2` or
`3/3` part counter on the right from level 2 up; a two-column grid of answers;
the footer, which reads "Tap your answer" until a pick; and the photo credit.

`06-question-l1.png` is Spain's Lamine Yamal (10), captured on arrival, unanswered. The slot
chips show what level 1 gives for free (position, age, club) beside `NAME ?`, the active
slot with the accent outline; the prompt is `WHO WEARS 10?` over four name
options and has no part counter, as there is only one part.

`07-question-l2.png` is Spain's Pedri (20), captured on arrival, unanswered, like the
level-1 shot; `WHO WEARS 20?`.
What differs is the slots: position is no longer given, so `POS` is a dashed,
empty slot waiting behind `NAME ?`, and the prompt carries `1/2`.

Both level-3 captures show the **third part**, the only state where the whole
question is in play at once — `NAME` and `POS` slots settled green with their
answers filled in, the last slot (`CLUB ?` or `NAT ?`) active, the counter at
`3/3`, and the last part's four options still open. They are two different
questions, not one screen twice: `squad.kind` decides what the third part asks.
`08-question-l3.png` is a **nation** squad (Spain, Pedri), so it asks the player's
**club** (`WHICH CLUB?`, text options); `08-question-l3-nationality.png` is a
**club** squad (Real Madrid, Kylian Mbappé), so it asks their **nationality**
(`NATIONALITY?`) — and only nationality options carry flag images.

The three results captures are the three tiers `resultTier` distinguishes, all
from one Spain level-1 round. `09-results.png` is a failed round, 2/10: the
corner mark is grey, the title reads `THESE ARE THE ONES TO LEARN` over
"Score 8/10 to unlock level 2.", the time box (`TIME` and `YOUR BEST`, `0:40`: the captures
play each round on a still clock that moves 2 s per tap, so the times repeat from run
to run), the strip's eight red segments and two green, each numbered with its shirt,
and `MISSED · 8 PLAYERS` with "Swipe for all" over a row of photo cards (the first
Ferran Torres, "You picked Mikel Oyarzabal"), the third cut off at the edge. Its main button is `RETRY THIS ROUND`, with
`Study this squad` beneath and no retry icon. `09-results-passed.png` is a
cleared round that still missed one player, 9/10: the strike in `accentLine` with a
green ball, `LEVEL 1 CLEARED`, the time box with `NEW BEST` over `BEFORE` (the failed round's 2/10), one card
(Dean Huijsen, "You picked Marc Cucurella"), and `PLAY LEVEL 2` as the main button,
with the retry icon beside `Study this squad`. `09-results-flawless.png` is the
10/10 **a la escuadra** state, at its end frame: a green score and title with the round's
shirt numbers standing behind them in outline, the green strike with its trail, the
time box with `NEW BEST` over `BEFORE` (the passed round's 9/10), `ALL 10 · NOTHING
MISSED` over the ten players in green-ringed circles, and the same actions as a pass.

The first two share captures are the failed round's Results with the share
sheet open, one per format. The sheet rises from the bottom over a dimmed scrim: a
handle, `SHARE YOUR ROUND` with a close ×, an **Image / Text** switch with a
sliding pill, a preview, a hint and the share button.
`09-results-share.png` is the Image format, the default: a scaled copy of the
share picture — the team's bands across the top, the escuadra mark and
wordmark, `SPAIN · 2026 · LEVEL 1`, the score with two grey bars for a corner,
`STILL LEARNING`, ten squares carrying the shirt numbers (green filled, red
outlined) and "Can you name Spain's squad?" over the link — then the hint
"Story-sized picture. No player photos, no names — friends can still play it."
and `SHARE IMAGE`. The picture always draws in the dark palette, so it is the
same in the `-light` capture; only the sheet around it changes.
`09-results-share-text.png` is the Text format: the message as a chat bubble
(the header, the score with its ten squares, the link, and "Preview" at the
bottom right), the hint "The score grid for group chats, with a link to the
app." and `SHARE TEXT`. On web the share button does nothing.
`09-results-share-flawless.png` is the Image format after a flawless Barcelona
level-1 round, whose Results are not captured: the picture turns green under
Barcelona's bands, with a green `10/10`, the strike with its ball and trail,
`A LA ESCUADRA` and ten green squares.

`09-results-credits.png` is the passed round's Results after a tap on
`Photo credits · N`: the same sheet, titled `PHOTO CREDITS` with a close ×,
lists each photo the round showed as its shirt number and name, then the
author, the licence and "cropped", the author and the licence underlined as
links. The sheet is as tall as the list, and scrolls only past the screen's
height. Study opens the same sheet, its rows named the same way, or by shirt
number only while Hide names is on.

The eight exam captures are Spain's exam at `SEED`, the level-1 Results runs' seed. Exam mode
asks all 23 players, one at a time, by shirt number alone: no photo, no options, no
stats. `10-exam-question.png` is the first question, `WHO WEARS 3?`, with `pe` typed in
the field: the number on the team's bands with the escuadra corner, the `NAME ?`
slot active over empty `POS` and `CLUB` slots, the `1/3` part counter, a `Don't know`
pill beside the field and the suggestions, `Pedri` and `Pedro Porro`, in a list under it
with the typed letters bold. `10-exam-position.png` is the same question with `Pedri`
picked: the name slot filled, with no verdict colour, `POSITION?` at `2/3`, the field
dimmed to `Pick a position below` and four chips, `GK Keeper`, `DF Defender`, `MF
Midfield` and `FW Forward`.

`10-exam-results.png` is an exam with a wrong position, a wrong name and a Don't know,
so 20/23, a pass (the mark is 19): a violet PASSED stamp over `/23`, `EXAM PASSED` with no line
under it, the time box with `TIME` and `YOUR BEST`, the 23-segment strip (three red) and
`MISSED · 3 PLAYERS` over a card per miss with all its parts, the wrong ones in red
(`Don't know`, `you: GK`, `you: David Raya`) and the right ones plain, then `RIGHT · 20
PLAYERS` at the bottom edge, its rows below the fold. `10-exam-results-failed.png` is the
exam with two misses more, so 18/23: a red FAILED stamp, `THESE ARE THE ONES TO
LEARN` and `Score 19/23 to pass.`, the time box with `YOUR BEST 20/23`, the strip with
five red and `MISSED · 5 PLAYERS` over five cards, three in frame.
`10-exam-results-share.png` is its share sheet on Image: the picture under Spain's bands
with `SPAIN · 2026 · EXAM MODE`, `18/23` with its FAILED stamp, `STILL LEARNING` and 23
squares, 7 to a row. `10-exam-results-share-text.png` is the Text tab: `Escuadra · Spain ·
Exam mode` over `18/23` and its 23 squares, which wrap inside the bubble.
`10-exam-results-flawless.png` is the same exam retaken without a miss, at its end frame
(the capture touches the screen to skip the celebration's 3 s): `23/23` in green with a green EXCELLENT
stamp and the shirt numbers behind it, `A LA ESCUADRA`, the time box with `NEW BEST` over `BEFORE 20/23`, an all-green
strip and the 23 players in circles with their surnames (a player with no photo shows
the team's bands and number). The times are the exam's taps at 2 s each, so they
repeat from run to run.
`10-exam-results-share-flawless.png` is its share sheet on Image: the picture turns green
under Spain's bands, with a green `23/23` and its EXCELLENT stamp, `A LA ESCUADRA` and 23
green squares, over the flawless Results. The store and Play profiles capture only this exam,
for the listing, so there its time box has no `BEFORE`.

The three Study captures are Inter Milan, a club squad, so each line under a
name is a nationality with its flag (a nation squad shows the club instead).
`05-study.png` is the default view, cards: the top bar (back, `Hide names`, the
list toggle), the team's banner and `INTER MILAN · 2026/27` over `SQUAD` and
`24 players`, the `All 24 / GK 3 / DF 8 / MF 9 / FW 4` filters, then two columns
of photo cards in shirt-number order, each with its number on a dark band across the top (legible over any photo), a position chip, and the name over the nationality; a player with no photo shows the team's colour bands.
`05-study-list.png` is the same squad after one tap of the toggle, which now
shows the grid glyph: 64 pt rows of avatar, number, name over nationality and a
position chip. `05-study-hidden.png` is the cards with `Hide names` on: the
button reads `Show names` and every name is a dashed `Tap to reveal` pill. The
`Photo credits · 21` line at the end of the list is below the fold in all three.

## Vocabulary

_Escuadra_ means the squad, and _a la escuadra_ means a shot into the top
corner of the goal — the perfect strike. A flawless round is **a la escuadra**;
use that term rather than "perfect score". The product is called **Escuadra**;
"Squad Trainer", "Squad Game" and "Squad Quiz" are stale names that predate it.
