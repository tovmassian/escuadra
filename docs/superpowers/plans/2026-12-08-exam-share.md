# Sharing an exam Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An exam passes at the levels' 80%, a failed exam's corner is red, and an exam's
result can be shared as the levels' picture and text.

**Architecture:** The decisions are pure and tested: `passMark` in `lib/scoring.ts`,
`failCornerTone` in `lib/resultsView.ts`, `examResultCopy` in `lib/examResultsView.ts`,
and the share model in `lib/shareResult.ts` learning `RoundLevel`. The screens then read
them: `ResultScore` and `ShareCard` colour the fail corner by the tone, `ShareCard` lays
out 7 squares to a row past 10, and exam Results gets the levels' `ShareSheet`.

**Tech Stack:** Expo SDK 58, React Native 0.88, TypeScript (strict), Vitest (node),
Playwright (`npm run shots`).

**Spec:** `docs/superpowers/specs/2026-12-07-exam-mode-design.md` §1 (The reveal; Sharing
an exam), §5 (the `lib/resultsView.ts`, `lib/shareResult.ts` and `components/ShareCard.tsx`
rows), §6 (`result.shared`), §9.

## Global Constraints

- Work in `/Users/khachaturtovmasyan/Projects/escuadra/.claude/worktrees/exam-mode` on
  `feat/exam-mode`, after `nvm use` (Node 24). Never run git in the main checkout.
- Guardrail 5: no hard-coded colour, spacing or font size. Colours come from
  `useThemeColors()`; `ShareCard` alone draws in `palettes.dark`.
- User-visible text lives in `i18n/` and is read through `useT()`. A `lib/` function that
  builds text takes `messages` as its last argument.
- Tests go in the `__tests__/` folder beside the code. Test first: see a test fail for the
  right reason before writing the code.
- Telemetry contract: add, never rename. `result.shared` keeps its five properties
  (`squad`, `kind`, `level`, `score`, `format`); only `level` gains the value `'exam'`. Never
  edit an expectation in `lib/__tests__/telemetryEvents.test.ts`; add a test.
- About does not change: `i18n/__tests__/catalogs.test.ts`'s About hash stays as it is.
- The pass mark is `PASS_RATIO` (0.8): 8 of 10, 12 of 15, 19 of 23, 20 of 24, 23 of 28.
- English copy, exact: `exam.passedTitle` "Exam passed"; `exam.toPass` "Score 19/23 to
  pass." (spoken "Score 19 of 23 to pass."); the picture's titles "Still learning", "Exam
  passed", "A la escuadra"; its eyebrow "Spain · 2026 · Exam mode"; the text's header
  "Escuadra · Spain · Exam mode".
- The fail corner: `error` on the exam; on a level it stays as today, `textMuted` on
  Results and `border` on the picture.
- The share picture: 5 squares to a row for a round of up to `ROUND_LENGTH` (10), 7 past it.
- A level's Results, its share picture and its share text look and read exactly as before.
- Commits cite `(#303)` only and end with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never `--no-verify`, never a
  bare `git stash`.

---

### Task 1: The pass mark, the exam's copy and the fail corner's tone

**Files:**

- Modify: `lib/scoring.ts` (add `passMark` after `PASS_RATIO`)
- Modify: `lib/resultsView.ts` (imports; `CornerTone`, `failCornerTone`; `resultCopy` uses `passMark`)
- Modify: `lib/ladderView.ts:10-16` (`PASS_MARK` from `passMark`)
- Modify: `lib/examResultsView.ts` (add `examResultCopy`)
- Modify: `i18n/en.ts`, `i18n/es.ts`, `i18n/fr.ts`, `i18n/it.ts`, `i18n/de.ts` (the `exam` section)
- Test: `lib/__tests__/scoring.test.ts`, `lib/__tests__/resultsView.test.ts`, `lib/__tests__/examResultsView.test.ts`

**Interfaces:**

- Produces:
  - `passMark(total: number): number` in `lib/scoring.ts`.
  - `type CornerTone = 'muted' | 'miss'` and `failCornerTone(level: RoundLevel): CornerTone` in `lib/resultsView.ts`.
  - `examResultCopy({ tier, total, teamName, season }: { tier: ResultTier; total: number; teamName: string; season: string }, messages: Messages): { title: string; verdict: { text: string; spoken?: string } | null }` in `lib/examResultsView.ts`.
  - Catalog keys `exam.passedTitle: string` and `exam.toPass: (target: string) => string`, right after `exam.flawlessVerdict` in every catalog.

- [ ] **Step 1: Write the failing tests**

In `lib/__tests__/scoring.test.ts`, import `passMark` beside the existing names
(`import { PASS_RATIO, ROUND_LENGTH, passMark, scoreKey } from '../scoring';`) and add at
the end of the file:

```ts
describe('passMark', () => {
  it.each([
    [10, 8],
    [15, 12],
    [23, 19],
    [24, 20],
    [28, 23],
  ])('passes a round of %i at %i', (total, mark) => {
    expect(passMark(total)).toBe(mark);
  });
});
```

In `lib/__tests__/resultsView.test.ts`, add `failCornerTone` to the import from
`'../resultsView'`, add `import { passMark } from '@/lib/scoring';`, and add at the end:

```ts
// The "Score 19/23 to pass" line and the tier read the same mark, so they must agree at
// every round length a squad can have: the mark passes, one less fails.
describe('passMark and resultTier', () => {
  it('agree for every round from 1 to 40 questions', () => {
    for (let total = 1; total <= 40; total++) {
      const mark = passMark(total);
      expect(resultTier(mark, total), `${mark}/${total}`).not.toBe('fail');
      expect(resultTier(mark - 1, total), `${mark - 1}/${total}`).toBe('fail');
    }
  });
});

describe('failCornerTone', () => {
  it("draws a failed exam's corner as a miss, and a failed level's muted", () => {
    expect(failCornerTone('exam')).toBe('miss');
    expect(failCornerTone(1)).toBe('muted');
    expect(failCornerTone(2)).toBe('muted');
    expect(failCornerTone(3)).toBe('muted');
  });
});
```

In `lib/__tests__/examResultsView.test.ts`, add `examResultCopy` to the import from
`'@/lib/examResultsView'` and add at the end:

```ts
describe('examResultCopy', () => {
  const base = { total: 23, teamName: 'Spain', season: '2026' };

  it('a la escuadra: the title and the verdict', () => {
    expect(examResultCopy({ ...base, tier: 'excellent' }, en)).toEqual({
      title: 'A la escuadra',
      verdict: { text: 'Spain · 2026, exam mode. All 23, from the shirt numbers alone.' },
    });
  });

  it('passed: "Exam passed", with no line under it', () => {
    expect(examResultCopy({ ...base, tier: 'passed' }, en)).toEqual({
      title: 'Exam passed',
      verdict: null,
    });
  });

  it('failed: what to learn, and the score that passes, spoken in words', () => {
    expect(examResultCopy({ ...base, tier: 'fail' }, en)).toEqual({
      title: 'These are the ones to learn',
      verdict: { text: 'Score 19/23 to pass.', spoken: 'Score 19 of 23 to pass.' },
    });
  });

  it("takes the pass mark from the exam's own length", () => {
    expect(examResultCopy({ ...base, total: 28, tier: 'fail' }, en).verdict?.text).toBe(
      'Score 23/28 to pass.',
    );
  });
});
```

- [ ] **Step 2: Run the tests to see them fail**

Run: `npx vitest run lib/__tests__/scoring.test.ts lib/__tests__/resultsView.test.ts lib/__tests__/examResultsView.test.ts`
Expected: FAIL: `passMark`, `failCornerTone` and `examResultCopy` are not exported.

- [ ] **Step 3: Add `passMark` to `lib/scoring.ts`**

After `export const PASS_RATIO = 0.8;`:

```ts
/** The lowest score that passes a round of `total` questions: 8 of 10, 19 of 23.
 *  `resultTier` passes a round at `correct / total >= PASS_RATIO`, and this is the
 *  smallest such score, so a "Score 19/23 to pass" line and the tier never disagree
 *  (`lib/__tests__/resultsView.test.ts` checks every round from 1 to 40). */
export function passMark(total: number): number {
  return Math.ceil(PASS_RATIO * total);
}
```

- [ ] **Step 4: Add the tone to `lib/resultsView.ts` and use `passMark`**

Change the scoring import to `import { PASS_RATIO, ROUND_LENGTH, passMark } from '@/lib/scoring';`
and the question-engine import to
`import type { QuestionPart, RoundLevel } from '@/lib/questionEngine';`.

After `resultTier`, add:

```ts
/** How a failed round's corner is drawn (spec 2026-12-07 §1, Sharing an exam):
 *  `miss`, in `error`, on the exam, the graded test; `muted`, grey, on a level,
 *  which is practice. Results' score and the share picture both read it. */
export type CornerTone = 'muted' | 'miss';

export function failCornerTone(level: RoundLevel): CornerTone {
  return level === 'exam' ? 'miss' : 'muted';
}
```

In `resultCopy`, replace the fail branch's mark:

```ts
const mark = passMark(ROUND_LENGTH);
const verdict = (target: string) =>
  hasNextLevel ? results.toUnlock(target, level + 1) : results.toClear(target, level);
return {
  title: results.failTitle,
  verdict: verdict(`${mark}/${ROUND_LENGTH}`),
  verdictSpoken: verdict(results.targetSpoken(mark, ROUND_LENGTH)),
};
```

- [ ] **Step 5: Use `passMark` in `lib/ladderView.ts`**

Replace `const PASS_MARK = Math.ceil(PASS_RATIO * ROUND_LENGTH);` with
`const PASS_MARK = passMark(ROUND_LENGTH);`, add `passMark` to the import from
`'@/lib/scoring'`, and drop `PASS_RATIO` from that import if nothing else in the file uses
it (`grep -n PASS_RATIO lib/ladderView.ts`). Keep the comment above it.

- [ ] **Step 6: Add the copy to every catalog**

In each catalog's `exam` section, right after `flawlessVerdict`, add the two keys. English
(`i18n/en.ts`):

```ts
    /** A passed exam's title on Results, and the share picture's (spec 2026-12-07 §1). */
    passedTitle: 'Exam passed',
    /** Under a failed exam's title. `target` is "19/23", or "19 of 23" spoken. */
    toPass: (target: string) => `Score ${target} to pass.`,
```

`i18n/es.ts`:

```ts
    passedTitle: 'Examen aprobado',
    toPass: (target: string) => `Consigue ${target} para aprobar.`,
```

`i18n/fr.ts`:

```ts
    passedTitle: 'Examen réussi',
    toPass: (target: string) => `Fais ${target} pour réussir l’examen.`,
```

`i18n/it.ts`:

```ts
    passedTitle: 'Esame superato',
    toPass: (target: string) => `Fai ${target} per superare l’esame.`,
```

`i18n/de.ts`:

```ts
    passedTitle: 'Prüfung bestanden',
    toPass: (target: string) => `Mit ${target} bestehst du die Prüfung.`,
```

These four go to native-speaker review (below, Copy review) while the next tasks run.

- [ ] **Step 7: Add `examResultCopy` to `lib/examResultsView.ts`**

Add the imports `import { A_LA_ESCUADRA_TITLE } from '@/i18n/names';`,
`import type { ResultTier } from '@/lib/resultsView';` and
`import { passMark } from '@/lib/scoring';`, then at the end of the file:

```ts
/** The exam's title and the line under it (spec 2026-12-07 §1, The reveal): a la
 *  escuadra with its verdict; "Exam passed" alone; or the fail title with the score
 *  that passes, spoken in words, since a screen reader can read "19/23" as a date. */
export function examResultCopy(
  {
    tier,
    total,
    teamName,
    season,
  }: { tier: ResultTier; total: number; teamName: string; season: string },
  messages: Messages,
): { title: string; verdict: { text: string; spoken?: string } | null } {
  if (tier === 'excellent') {
    return {
      title: A_LA_ESCUADRA_TITLE,
      verdict: { text: messages.exam.flawlessVerdict(teamName, season, total) },
    };
  }
  if (tier === 'passed') return { title: messages.exam.passedTitle, verdict: null };
  const mark = passMark(total);
  return {
    title: messages.results.failTitle,
    verdict: {
      text: messages.exam.toPass(`${mark}/${total}`),
      spoken: messages.exam.toPass(messages.results.targetSpoken(mark, total)),
    },
  };
}
```

- [ ] **Step 8: Run the tests to see them pass**

Run: `npx vitest run lib/__tests__/scoring.test.ts lib/__tests__/resultsView.test.ts lib/__tests__/examResultsView.test.ts lib/__tests__/ladderView.test.ts i18n/__tests__`
Expected: PASS, every file.

Run: `npm run typecheck && npm run lint`
Expected: no errors.

- [ ] **Step 9: Commit**

```bash
git add lib/scoring.ts lib/resultsView.ts lib/ladderView.ts lib/examResultsView.ts i18n/en.ts i18n/es.ts i18n/fr.ts i18n/it.ts i18n/de.ts lib/__tests__/scoring.test.ts lib/__tests__/resultsView.test.ts lib/__tests__/examResultsView.test.ts
git commit -m "feat(exam): the exam's pass mark, its Results copy and the fail corner's tone (#303)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: The share text, picture model and statistic learn the exam

**Files:**

- Modify: `lib/shareResult.ts`
- Modify: `theme/tokens.ts` (`sizes.shareCard`)
- Modify: `lib/telemetryEvents.ts:126` (`result.shared`'s `level`)
- Modify: `docs/superpowers/specs/2026-10-26-telemetry-2-0-design.md` (its 2.1.0 note)
- Test: `lib/__tests__/shareResult.test.ts`, `lib/__tests__/telemetryEvents.test.ts`

**Interfaces:**

- Consumes (Task 1): `failCornerTone(level: RoundLevel): CornerTone`, `type CornerTone`, catalog key `exam.passedTitle`.
- Produces:
  - `ShareInput.level: RoundLevel` and `ShareCardInput.level: RoundLevel` (were `number`).
  - `ShareCardView.failTone: CornerTone`.
  - `shareColumns(count: number): number` in `lib/shareResult.ts`.
  - Token `sizes.shareCard.columnsLong: 7`.
  - `TelemetryProps['result.shared'].level: RoundLevel`.

- [ ] **Step 1: Write the failing tests**

In `lib/__tests__/shareResult.test.ts`, add `shareColumns` to the import from
`'../shareResult'` and add at the end:

```ts
describe('an exam', () => {
  const outcomes = (right: number, total: number) =>
    Array.from({ length: total }, (_, i) => i < right);
  const examItems = (right: number, total: number) =>
    Array.from({ length: total }, (_, i) => ({ no: i + 1, correct: i < right }));
  const card = (right: number, total: number) =>
    shareCardView(
      { teamName: 'Spain', season: '2026', level: 'exam', items: examItems(right, total) },
      en,
    );

  it('heads the text with Exam mode and gives every player a square', () => {
    expect(
      formatShareText({ teamName: 'Spain', level: 'exam', outcomes: outcomes(20, 23) }, en),
    ).toBe(
      ['Escuadra · Spain · Exam mode', `20/23  ${G.repeat(20)}${R.repeat(3)}`, '', SHARE_URL].join(
        '\n',
      ),
    );
  });

  it('says a la escuadra on a flawless exam', () => {
    expect(
      formatShareText({ teamName: 'Spain', level: 'exam', outcomes: outcomes(23, 23) }, en),
    ).toContain('23/23  a la escuadra');
  });

  it("names Exam mode in the picture's eyebrow", () => {
    expect(card(20, 23).eyebrow).toBe('Spain · 2026 · Exam mode');
  });

  it('titles a failed exam "Still learning", with its corner a miss', () => {
    expect(card(18, 23)).toMatchObject({
      correct: 18,
      total: 23,
      tier: 'fail',
      title: 'Still learning',
      failTone: 'miss',
    });
  });

  it('titles a passed exam "Exam passed"', () => {
    expect(card(19, 23)).toMatchObject({ tier: 'passed', title: 'Exam passed' });
  });

  it('titles a flawless exam a la escuadra', () => {
    expect(card(23, 23)).toMatchObject({ tier: 'excellent', title: 'A la escuadra' });
  });

  it("keeps a failed level's corner muted", () => {
    const view = shareCardView(
      {
        teamName: 'Spain',
        season: '2026',
        level: 1,
        items: [...'0000111010'].map((c, i) => ({ no: i + 1, correct: c === '1' })),
      },
      en,
    );
    expect(view.failTone).toBe('muted');
  });
});

describe('shareColumns', () => {
  it("puts a level's 10 squares five to a row", () => {
    expect(shareColumns(10)).toBe(5);
  });

  it("puts an exam's squares seven to a row, so the largest squad's 28 take four rows", () => {
    expect(shareColumns(11)).toBe(7);
    expect(shareColumns(23)).toBe(7);
    expect(Math.ceil(28 / shareColumns(28))).toBe(4);
  });
});
```

In `lib/__tests__/telemetryEvents.test.ts`, next to the test named "sends an exam round's
total and Don't knows as numbers, and the level as 'exam'", add:

```ts
it("sends an exam's share with the level as 'exam'", () => {
  expect(
    buildPayload('result.shared', {
      squad: 'esp',
      kind: 'nation',
      level: 'exam',
      score: 20,
      format: 'image',
    }),
  ).toEqual({ squad: 'esp', kind: 'nation', level: 'exam', score: '20', format: 'image' });
});
```

- [ ] **Step 2: Run the tests to see them fail**

Run: `npm run typecheck`
Expected: FAIL: `level: 'exam'` is not assignable to `number` in `shareResult.test.ts`, and not to `Level` in `telemetryEvents.test.ts`; `shareColumns` is not exported.

- [ ] **Step 3: Add the token**

In `theme/tokens.ts`, in `sizes.shareCard`, after `columns: 5,`:

```ts
    columnsLong: 7, // an exam's squares, past a level's 10
```

- [ ] **Step 4: Teach `lib/shareResult.ts` the exam**

Imports, replacing the `resultsView` import:

```ts
import type { RoundLevel } from '@/lib/questionEngine';
import {
  failCornerTone,
  isFlawless,
  resultTier,
  type CornerTone,
  type ResultTier,
} from '@/lib/resultsView';
import { ROUND_LENGTH } from '@/lib/scoring';
import { sizes } from '@/theme/tokens';
```

`ShareInput.level` and `ShareCardInput.level` become `level: RoundLevel;`.

After the `ShareInput` interface, add:

```ts
// A level's label, or the exam's name, as Results' top bar says it.
function levelLabel(level: RoundLevel, messages: Messages): string {
  return level === 'exam' ? messages.examMode.title : messages.common.level(level);
}
```

In `shareTextParts`, the header becomes
`header: [ESCUADRA, teamName, levelLabel(level, messages)].join(' · '),`.

`ShareCardView`: its `eyebrow` comment becomes
`/** "Spain · 2026 · Level 2" or "Spain · 2026 · Exam mode"; the card sets it in capitals. */`,
and after `tier: ResultTier;` add:

```ts
/** How the corner is drawn on a fail: a miss, red, on the exam (spec 2026-12-07 §1). */
failTone: CornerTone;
```

`cardTitle` becomes:

```ts
// Results' fail title ("These are the ones to learn") speaks to the player;
// the picture speaks to whoever receives it, so a fail reads "Still learning".
function cardTitle(tier: ResultTier, level: RoundLevel, messages: Messages): string {
  if (tier === 'excellent') return A_LA_ESCUADRA_TITLE;
  if (tier === 'passed') {
    return level === 'exam' ? messages.exam.passedTitle : messages.results.clearedTitle(level);
  }
  return messages.share.stillLearning;
}
```

In `shareCardView`, the eyebrow becomes
`eyebrow: [teamName, season, levelLabel(level, messages)].join(' · '),` and after `tier,`
add `failTone: failCornerTone(level),`.

At the end of the file:

```ts
/** Squares to a row on the share picture: a level's 10 in two rows of 5, an exam's,
 *  up to 28, in rows of 7 (spec 2026-12-07 §1, Sharing an exam). */
export function shareColumns(count: number): number {
  return count > ROUND_LENGTH ? sizes.shareCard.columnsLong : sizes.shareCard.columns;
}
```

- [ ] **Step 5: Widen `result.shared`'s level**

In `lib/telemetryEvents.ts`, `'result.shared': TeamProps & { level: Level; score: number; format: ShareFormat };`
becomes `'result.shared': TeamProps & { level: RoundLevel; score: number; format: ShareFormat };`.
If `Level` is then unused in the file, drop it from its import (`grep -n "\bLevel\b" lib/telemetryEvents.ts`).

- [ ] **Step 6: Note it in the data dictionary**

In `docs/superpowers/specs/2026-10-26-telemetry-2-0-design.md`, replace:

```markdown
2.1.0 (spec 2026-12-07-exam-mode-design.md §6) added these: `level: 'exam'`, `total`,
`dontKnow` and `tips.closed`'s `exam` screen, and an exam's `seconds` reaches 3600. Nothing
was renamed.
```

with:

```markdown
2.1.0 (spec 2026-12-07-exam-mode-design.md §6) added these: `level: 'exam'`, on the rounds'
events and on `result.shared`, `total`, `dontKnow` and `tips.closed`'s `exam` screen, and an
exam's `seconds` reaches 3600. Nothing was renamed.
```

- [ ] **Step 7: Run the tests to see them pass**

Run: `npx vitest run lib/__tests__/shareResult.test.ts lib/__tests__/telemetryEvents.test.ts && npm run typecheck && npm run lint`
Expected: PASS, and no type or lint errors. The level Results and `ShareSheet` still compile: a `Level` is a `RoundLevel`.

- [ ] **Step 8: Commit**

```bash
git add lib/shareResult.ts theme/tokens.ts lib/telemetryEvents.ts docs/superpowers/specs/2026-10-26-telemetry-2-0-design.md lib/__tests__/shareResult.test.ts lib/__tests__/telemetryEvents.test.ts
git commit -m "feat(share): the share text, picture and statistic learn the exam (#303)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: The screens: the red corner, 7 to a row, and Share on exam Results

**Files:**

- Modify: `components/ResultScore.tsx`
- Modify: `components/ResultsHeader.tsx`
- Modify: `app/play/[squadId]/[level]/results.tsx` (pass `failTone`)
- Modify: `components/ShareCard.tsx`
- Modify: `app/play/[squadId]/exam/results.tsx`

**Interfaces:**

- Consumes (Tasks 1 and 2): `failCornerTone`, `type CornerTone`, `resultTier` (`lib/resultsView.ts`); `examResultCopy` (`lib/examResultsView.ts`); `shareColumns`, `ShareCardView.failTone` (`lib/shareResult.ts`); `ShareSheet`'s props `{ visible, onClose, card: ShareCardInput & { marker }, text: ShareInput, onShared: (format) => void }`.
- Produces: `ResultScore` and `ResultsHeader` take a required `failTone: CornerTone`. Test ID `exam-results-share` on exam Results' Share button (Task 4's captures tap it).

No unit test: screens and components are checked by `npm run shots` (Task 4), as `.claude/rules/testing.md` says.

- [ ] **Step 1: `ResultScore` colours the fail bars by the tone**

In `components/ResultScore.tsx`:

- the import `import type { ResultTier } from '@/lib/resultsView';` becomes
  `import type { CornerTone, ResultTier } from '@/lib/resultsView';`;
- add `failTone,` to the destructured props and `failTone: CornerTone;` to their type, after `tier`;
- after `const frameColor = …;` add
  `const failColor = failTone === 'miss' ? colors.error : colors.textMuted;`;
- in `styles.crossbar` and `styles.post`, `backgroundColor: colors.textMuted,` becomes
  `backgroundColor: failColor,`;
- the header comment's "two grey bars on a fail;" becomes "two bars on a fail, grey on a
  level and red on the exam (`failCornerTone`);".

- [ ] **Step 2: `ResultsHeader` passes it through**

In `components/ResultsHeader.tsx`: the type import becomes
`import type { CornerTone, ResultTier, TimeBoxModel } from '@/lib/resultsView';`; add the
prop after `tier`:

```ts
/** How a failed round's corner is drawn: `failCornerTone` of the round's level. */
failTone: CornerTone;
```

(destructure `failTone,` after `tier,`), and pass `failTone={failTone}` to `ResultScore`
after `tier={tier}`.

- [ ] **Step 3: The level Results passes its tone**

In `app/play/[squadId]/[level]/results.tsx`, add `failCornerTone,` to the import list from
`'@/lib/resultsView'`, and in `<ResultsHeader` add `failTone={failCornerTone(level)}` after
`tier={tier}`. A level's tone is `muted`, so the screen looks as before.

- [ ] **Step 4: `ShareCard` lays out 7 to a row past 10, and colours the fail corner**

In `components/ShareCard.tsx`:

- the import becomes `import { shareColumns, type ShareCardView, type ShareItem } from '@/lib/shareResult';`;
- replace the block from `// The squares fill the content width exactly, \`columns\` to a row.`through the`for` loop with:

```ts
// The squares fill the content width exactly: a level's 5 to a row, an exam's 7
// (`shareColumns`). A row of 7 draws smaller squares, and their numbers and
// corners with them, by `fit`.
const gap = spacing.xs * k;
const inner = width - 2 * card.pad * k;
const columns = shareColumns(items.length);
const squareSide = (inner - (columns - 1) * gap) / columns;
const fit = squareSide / ((inner - (card.columns - 1) * gap) / card.columns);
// Laid out as rows rather than left to wrap: the squares and gaps equal the
// row's width, and a float that overshoots by a hair would push the last
// one onto a row of its own.
const rows: ShareItem[][] = [];
for (let i = 0; i < items.length; i += columns) {
  rows.push(items.slice(i, i + columns));
}
// The corner's bars on a fail: red on the exam, the card's grey on a level.
const failColor = view.failTone === 'miss' ? colors.error : colors.border;
```

- in `styles.square`, `borderRadius: card.squareRadius * k,` becomes
  `borderRadius: card.squareRadius * k * fit,`;
- `squareNumber: scaled(typography.shareSquare, k),` becomes
  `squareNumber: scaled(typography.shareSquare, k * fit),`;
- in `styles.crossbar` and `styles.post`, `backgroundColor: colors.border,` becomes
  `backgroundColor: failColor,`;
- in the comment above `export function ShareCard`, "a square per question," becomes "a
  square per question (5 to a row, an exam's 7), the corner red on a failed exam,".

For a level round `columns` is 5 and `fit` is 1, so a level's picture is unchanged.

- [ ] **Step 5: Exam Results: the tier, the copy, the red corner and Share**

In `app/play/[squadId]/exam/results.tsx`:

- imports: add `import { ShareSheet } from '@/components/ShareSheet';`; replace
  `import { A_LA_ESCUADRA_TITLE } from '@/i18n/names';` (now unused) with nothing; change
  `import { examGroups } from '@/lib/examResultsView';` to
  `import { examGroups, examResultCopy } from '@/lib/examResultsView';`; change
  `import { isFlawless, timeBox, type ResultTier } from '@/lib/resultsView';` to
  `import { failCornerTone, resultTier, timeBox } from '@/lib/resultsView';`;
- `const tier: ResultTier = isFlawless(score.correct, score.attempted) ? 'excellent' : 'fail';`
  becomes `const tier = resultTier(score.correct, score.attempted);`;
- after `const [crediting, setCrediting] = useState(false);` add:

```ts
// The share sheet, opened from the top bar, as on a level's Results.
const [sharing, setSharing] = useState(false);
```

- in `useReviewPrompt`, `covered: crediting,` becomes `covered: crediting || sharing,`;
- after `const teamName = squadDisplayName(squad, language);` add:

```ts
const copy = examResultCopy({ tier, total: score.attempted, teamName, season: squad.season }, t);
```

- `ResultsTopBar`'s `share={null}` becomes
  `share={{ testID: 'exam-results-share', onPress: () => setSharing(true) }}`;
- in `<ResultsHeader`, add `failTone={failCornerTone('exam')}` after `tier={tier}`; replace
  `title={flawless ? A_LA_ESCUADRA_TITLE : t.results.failTitle}` with `title={copy.title}`,
  and the whole `verdict={ flawless ? … : null }` prop with `verdict={copy.verdict}`;
- wrap the returned `<ScrollView …>…</ScrollView>` in a fragment, `<>` … `</>`, and add the
  sheet after `</ScrollView>`, inside the fragment:

```tsx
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
```

- the header comment's sentences "Any other exam takes the fail tier's look: the levels'
  pass mark does not apply to an exam. No Share in this version." become "An exam passes
  at the levels' 80% (`passMark`), with a passed level's look, and a failed exam's corner
  is red (`failCornerTone`). Share opens the levels' share sheet."

The actions stay as they are: only a flawless exam leads with another squad; a passed or
failed one leads with Retake exam.

- [ ] **Step 6: Check it builds**

Run: `npm run typecheck && npm run lint && npm test`
Expected: no errors; every test passes.

- [ ] **Step 7: Commit**

```bash
git add components/ResultScore.tsx components/ResultsHeader.tsx "app/play/[squadId]/[level]/results.tsx" components/ShareCard.tsx "app/play/[squadId]/exam/results.tsx"
git commit -m "feat(exam): a passed exam, a red corner on a failed one, and Share on its Results (#303)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: The captures, SCREENS.md and the CHANGELOG

**Files:**

- Modify: `scripts/capture-screens.mjs` (`EXAM_FAIL_MISSES`, `captureExamResults`)
- Modify: `design/SCREENS.md`
- Modify: `CHANGELOG.md` (the 2.1.0 Exam mode line)
- Regenerate: `design/screens/10-exam-results*.png` and the new captures

**Interfaces:**

- Consumes (Task 3): test IDs `exam-results-share`, `exam-results-primary`; the share sheet's `share-format-text`.

- [ ] **Step 1: Capture a failed exam and its share sheet**

In `scripts/capture-screens.mjs`, after `EXAM_MISSES`, add:

```js
// A failed exam: two misses more, so 18/23, under the pass mark of 19.
const EXAM_FAIL_MISSES = {
  ...EXAM_MISSES,
  7: { part: 'name', how: 'dontKnow' },
  9: { part: 'position', how: 'wrong' },
};
```

Replace `captureExamResults` and its comment with:

```js
/**
 * The exam's Results: a passed round with misses; a failed one, with its share sheet on
 * Image and on Text; and a flawless one at its end frame. They run in that order, so the
 * flawless one's time box shows `BEFORE 20/23`. A flawless Results celebrates for about
 * 3 s with 23 players, and a touch skips it to that frame, which is what is shot, so the
 * capture does not race the animation.
 */
async function captureExamResults(capture) {
  await playExam(capture, EXAM_MISSES);
  await capture.page.waitForTimeout(SETTLE_MS);
  await capture.shoot('10-exam-results');

  await playExam(capture, EXAM_FAIL_MISSES);
  await capture.page.waitForTimeout(SETTLE_MS);
  await capture.shoot('10-exam-results-failed');
  await capture.tapId('exam-results-share', { wait: SHEET_MS });
  await capture.shoot('10-exam-results-share');
  await capture.tapId('share-format-text', { wait: SWAP_MS });
  await capture.shoot('10-exam-results-share-text');

  await playExam(capture);
  await touchScreen(capture);
  await capture.page.waitForTimeout(SETTLE_MS);
  await capture.shoot('10-exam-results-flawless');
}
```

- [ ] **Step 2: Regenerate the screens**

Run `npm run shots` (`.claude/rules/design-handoff.md`). It starts its own Expo web server
(`scripts/dev-server.mjs`) and needs port 8081 free: `lsof -i :8081` shows nothing. It
takes several minutes, so run it in the background and wait for it to exit. Expected: it
finishes without error and writes
`design/screens/10-exam-results-failed{,-light}.png`,
`10-exam-results-share{,-light}.png` and `10-exam-results-share-text{,-light}.png`.

- [ ] **Step 3: Keep only the PNGs this change moves**

Run `node .superpowers/sdd/pngdiff.mjs HEAD` (it lists every tracked PNG in
`design/screens/` that differs from a revision, with the share of its pixels that
changed) and `git status --short design/screens` (which also lists the new, untracked
ones). Expected to change: `10-exam-results{,-light}.png` (the passed state: the strike,
`EXAM PASSED`, no line under it); `10-exam-results-flawless{,-light}.png` may move by its
time box only. Expected new: the six from Step 2. Home's PNGs drift on every run and Study's tip captures are
flaky on one photo: restore any PNG outside `10-exam-results*` with
`git checkout -- <file>`. Any other `09-*` (level Results or level share) PNG that changes
is a bug in Task 3: stop and report it.

Open `10-exam-results.png`, `10-exam-results-failed.png`, `10-exam-results-share.png` and
`10-exam-results-share-text.png` and check: the passed exam shows the strike and `EXAM
PASSED`; the failed one shows a red corner, `THESE ARE THE ONES TO LEARN` and `Score 19/23
to pass.`; the picture shows `SPAIN · 2026 · EXAM MODE`, `18/23`, a red corner,
`STILL LEARNING` and 23 squares 7 to a row (four rows, the last of two); the text shows
`Escuadra · Spain · Exam mode` and 23 squares.

- [ ] **Step 4: Describe them in `design/SCREENS.md`**

In the table, the `10-exam-results.png` row's description becomes
`Exam mode, Results — passed, with misses, one of them Don't know`, and after it add:

```markdown
| `screens/10-exam-results-failed.png` | Exam mode, Results — failed, with the red corner |
| `screens/10-exam-results-share.png` | Exam mode, Results — share sheet, Image |
| `screens/10-exam-results-share-text.png` | Exam mode, Results — share sheet, Text |
```

In the prose, replace the sentence that begins "`10-exam-results.png` is an exam with a
wrong position" through "then `RIGHT · 20 PLAYERS` below the fold." with:

```markdown
`10-exam-results.png` is an exam with a wrong position, a wrong name and a Don't know,
so 20/23, a pass (the mark is 19): the strike on the corner, `EXAM PASSED` with no line
under it, the time box with `TIME` and `YOUR BEST`, the 23-segment strip (three red) and
`MISSED · 3 PLAYERS` over a card per miss with all its parts, the wrong ones in red
(`Don't know`, `you: GK`, `you: David Raya`) and the right ones plain, then `RIGHT · 20
PLAYERS` below the fold. `10-exam-results-failed.png` is the exam with two misses more, so
18/23: the corner's bars in red, `THESE ARE THE ONES TO LEARN` and `Score 19/23 to pass.`,
the time box with `YOUR BEST 20/23`, and five missed cards.
`10-exam-results-share.png` is its share sheet on Image: the picture under Spain's bands
with `SPAIN · 2026 · EXAM MODE`, `18/23` with the red corner, `STILL LEARNING` and 23
squares, 7 to a row. `10-exam-results-share-text.png` is the Text tab: `Escuadra · Spain ·
Exam mode`, `18/23` and 23 squares.
```

Adjust any word that the captures in Step 3 show differently (the time box's tag, a
card's line), so the text says what the PNG shows. Then run
`npx prettier --write design/SCREENS.md`.

- [ ] **Step 5: The CHANGELOG line**

In `CHANGELOG.md`, under `## [2.1.0] - Unreleased`, `### Added`, the Exam mode line
becomes:

```markdown
- Exam mode: the whole squad on shirt numbers alone, answered by typing and picking, with every answer revealed at the end. It passes at 80%, and its result can be shared as a picture or text (#303).
```

- [ ] **Step 6: Check and commit**

Run: `npm run check`
Expected: it passes. Report its last lines.

```bash
git add scripts/capture-screens.mjs design/SCREENS.md CHANGELOG.md design/screens/10-exam-results*.png
git commit -m "docs(screens): a passed and a failed exam, and an exam's share sheet (#303)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Copy review (the controller, beside Tasks 2–4)

The four translations from Task 1, Step 6 go to a fresh native-speaker expert per
language (es for Spain, fr for France, it, de), each given the English source, the
catalog's existing `results.toClear`, `toUnlock`, `clearedTitle` and `exam.retake` for
tone, where each text shows (Results' title in capitals; the line under it; the share
picture's title in capitals) and `results.targetSpoken`'s form for the spoken target. A
reviewer's change goes into the catalog and back to a fresh reviewer until one finds
nothing. A change of meaning goes to the owner.

## Finish

1. A whole-branch review of the commits from `1a05c3b6` on (the spec) to `HEAD`.
2. `npm run check` on the final commit, its output reported.
3. Push `feat/exam-mode` to PR #303, and update the PR body: the summary, the screens
   table (the four new captures and the changed passed one) and the check's result.
