---
paths:
  - "lib/questionEngine.ts"
  - "lib/scoring.ts"
  - "lib/roundView.ts"
  - "lib/prng.ts"
  - "lib/examPools.ts"
  - "lib/suggest.ts"
  - "app/play/**"
  - "components/Answer*.tsx"
  - "components/SlotChip.tsx"
  - "components/Round*.tsx"
---

# The quiz

## Difficulty levels

| Level | Prompt               | Answer                                                                |
| ----- | -------------------- | --------------------------------------------------------------------- |
| 1     | Shirt number + stats | Player name, 4 options                                                |
| 2     | Shirt number + stats | Name (4 options), then position (GK / DF / MF / FW chips)             |
| 3     | Shirt number only    | Name (6 options), then position, then club or nationality — see below |

On level 3 the third part depends on `squad.kind`: a **club** squad asks the
player's **nationality**, a **nation** squad asks their **club**. Asking a nation
squad for nationality is a non-question, since every member shares it. A nation
player with no club (`club: null`, a free agent) is never asked the club part: they
stay in the roster as a name distractor, and levels 1 and 2 ask them as any player.

**One question, up to three parts.** A round is 10 questions at every level. A
level-2 or level-3 question is a single scored unit: it counts as correct only
when _every_ part is answered correctly. There is no partial credit. The progress
bar counts questions, not parts, so all three levels show 1..10.

Distractor quality is what makes or breaks this. Random wrong answers make the
game trivial; same-position and same-squad distractors make it a real test. On
level 3 the name distractors are drawn from the **same squad**, so they are
genuinely confusable.

## Exam mode

The whole squad, beside the ladder and always open (spec
`docs/superpowers/specs/2026-12-07-exam-mode-design.md`). Every numbered member is
asked once, in a shuffled order, on the shirt number alone: the name, the position,
then the club or nationality as on level 3. In a nation squad, a free agent, or a club
value that is no club (`NOT_CLUBS` in `lib/examPools.ts`), is asked two parts. Every part is asked even
after a wrong one, nothing says right or wrong until Results, and "Don't know" ends the
player, missed. The no-partial-credit rule holds. The best is `${squadId}:exam`, with
its `total`, since the squad's size changes with the sweep. `buildExam` in
`lib/questionEngine.ts` stays pure, as `buildRound` does.

## The question engine

**`lib/questionEngine.ts` stays pure.** No React, no store imports, no I/O.
Given a squad and a level, return questions. It's the piece most likely to
need iteration and it must be trivially unit-testable.

## Levels 1–3 are answered by tap

**No text input on levels 1–3. No keyboard for answering.** Every answer on
these levels is a tap — option cards and chip selectors are the entire input
vocabulary there. This is deliberate: typing player names on a phone is the
worst possible version of these levels. Do not add free-text answering or
fuzzy name matching to their questions. A new mode may take other input when
its issue or spec asks for it.

Two fields take typing, and only these. The **team picker's search** narrows the
club/nation list: narrowing a list is not answering a question. **Exam mode's field**
finds an answer: two letters show up to five matches, folded and matched at word starts
(`lib/suggest.ts`), and the answer is always a tap on one, or Return when only one is
shown, so it is graded exactly as a tap is. No fuzzy matching, and nothing typed is
ever stored or sent. Do not add free-text input anywhere else.
