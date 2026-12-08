# The exam's stamp, and privacy/2.1/ — Implementation Plan

> Superseded in its sizes and placement by Task 3's fix waves: the stamp hangs over the score's /N, and `theme/tokens.ts` holds the current values (typography.stamp 13 pt, sizes.stamp, sizes.shareCard.stampScale).

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development
> (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps
> use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Exam Results and the exam's share picture show a rubber stamp (FAILED, PASSED or
EXCELLENT, in `error`, `accentLine` or `success`) in place of the score's corner. The 2.1
privacy pages move from `privacy/3/` to `privacy/2.1/`.

**Architecture:** The stamp's choice and words are pure (`lib/resultsView.ts`), its beat is
pure (`lib/celebration.ts`), and one component (`components/ExamStamp.tsx`) draws it for
Results (`ResultScore`) and the picture (`ShareCard`). The red fail corner added earlier in
this PR (`CornerTone`, `failCornerTone`) is removed: a level's corner is back to how 2.0
drew it, and the exam draws no corner.

**Tech Stack:** Expo SDK 58, React Native 0.88, Reanimated, TypeScript strict
(`noUncheckedIndexedAccess`), Vitest (node; no RN renderer — screens are checked through
`npm run shots`).

**Spec:** `docs/superpowers/specs/2026-12-07-exam-mode-design.md` §1 _The stamp_ and
_Sharing an exam_, §4, §5 rows, §6 _The privacy pages_, §9.

## Global Constraints

- Work in `/Users/khachaturtovmasyan/Projects/escuadra/.claude/worktrees/exam-mode` on
  `feat/exam-mode`, after `source ~/.nvm/nvm.sh && nvm use` (Node 24). Never run git in
  the main checkout. Open project files with the Read tool (rules load that way).
- Guardrail 5: no hard-coded colour, spacing, size, angle or font size in components.
  Every number is a token in `theme/tokens.ts`. Colours come from `useThemeColors()`;
  `ShareCard` alone draws in `palettes.dark`.
- User-visible and spoken text lives in `i18n/` and is read through `useT()`. A `lib/`
  function that builds text takes `messages` as its last argument. `npm run lint` fails a
  hard-coded string in `app/` or `components/`.
- Tests go in `__tests__/` beside the code. Test first: see a test fail for the right
  reason before writing the code.
- The stamp is the exam's alone. A level's Results, its share picture and its share text
  look, move and read exactly as before this PR's Share work: the corner's bars in
  `textMuted` on Results and `border` on the picture on a fail, the strike on a pass.
  Every `09-*` capture stays as committed.
- The stamp's words and colours, exact: `'failed'` → `exam.stampFailed` "Failed" in
  `error`; `'passed'` → `exam.stampPassed` "Passed" in `accentLine`; `'excellent'` (a
  flawless exam only) → `exam.stampExcellent` "Excellent" in `success`. Drawn in capitals.
- Motion: the stamp lands in `stampMotion.duration` (≤ 300 ms). On a pass or a flawless
  exam it starts at the strike's beat and its landing carries that beat's haptic
  (`passed`, `escuadra`); on a fail it starts at `stripEnd(segments)` with no haptic.
  Reduce Motion, a skip and a screen reader's flawless round show it at rest.
- Telemetry and About do not change.
- `privacy/2/` (the live 2.0 policy) never moves. Only the unpublished 2.1 folder is
  renamed, to `privacy/2.1/`.
- Commits cite `(#303)` only and end with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never `--no-verify`, never a
  bare `git stash`.

---

### Task 1: The 2.1 privacy folder is `privacy/2.1/`

**Files:**

- Modify: `scripts/privacy-pages.ts` (`POLICY_DIR` and any comment naming `privacy/3/`)
- Modify: `scripts/__tests__/privacy-pages.test.ts` (every `privacy/3/`)
- Modify: `.claude/rules/i18n.md` (line ~24)
- Modify: `docs/release.md` (line ~91)
- Modify: `store/declarations.md` (lines ~35-39 and ~73)
- Modify: `store/app-review-notes.txt` (line ~27)

**Interfaces:** none consumed or produced; `POLICY_DIR` keeps its name and type.

- [ ] **Step 1: Find every reference**

Run: `git grep -n "privacy/3" -- ':!docs/superpowers/plans'`
Expected: the files above (the spec already reads `privacy/2.1/`). If any other file
appears, it changes too, and the report names it.

- [ ] **Step 2: Change the tests first**

In `scripts/__tests__/privacy-pages.test.ts`, every `privacy/3/` becomes `privacy/2.1/`,
including test titles (e.g. `'holds 2.1 in privacy/2.1/, English as the folder itself'`).
Run: `npx vitest run scripts/__tests__/privacy-pages.test.ts`
Expected: FAIL, e.g. `expected 'privacy/3/' to be 'privacy/2.1/'`.

- [ ] **Step 3: Change the generator**

`scripts/privacy-pages.ts`: `export const POLICY_DIR = 'privacy/2.1/';` and any comment
that says `privacy/3/`. Read how the 2.0 page's "earlier versions" link and the 2.1 page's
own links are built: if any of them is derived from a folder number (for example
`privacy/${n}/`), make it use `POLICY_DIR` or the literal `privacy/2/` as appropriate, and
add a test that the 2.1 English page links its earlier versions to
`../../privacy/2/index.html`, which the current test file may already pin.
Run: `npx vitest run scripts/__tests__/privacy-pages.test.ts`
Expected: PASS.

- [ ] **Step 4: Docs and store files**

Replace `privacy/3/` with `privacy/2.1/` in `.claude/rules/i18n.md`, `docs/release.md`,
`store/declarations.md` (all six URLs) and `store/app-review-notes.txt`. Keep each
sentence otherwise as it is.

- [ ] **Step 5: Render the pages once, outside the repo, to see the folder**

Run: `PRIVACY_PAGES="$(mktemp -d)" node scripts/privacy-pages.ts` (read the script's
header for the exact invocation if it differs) and list the output folder.
Expected: five pages under `<dir>/privacy/2.1/`, none under `privacy/3/`. Paste the listing
and the `<link rel="canonical"` line of `index.html` in the report. Delete the temp folder.

- [ ] **Step 6: Commit**

```bash
npx prettier --check scripts/privacy-pages.ts scripts/__tests__/privacy-pages.test.ts .claude/rules/i18n.md docs/release.md store/declarations.md
git add scripts/privacy-pages.ts scripts/__tests__/privacy-pages.test.ts .claude/rules/i18n.md docs/release.md store/declarations.md store/app-review-notes.txt
git commit -m "fix(privacy): the 2.1 policy's folder is privacy/2.1/, not privacy/3/ (#303)

privacy/3/ would read as version 3. The folder names the first version
the policy applies to, as privacy/2/ does for 2.0, which stays where it is.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: The stamp's choice, words, beat and tokens

**Files:**

- Modify: `lib/resultsView.ts` (remove `CornerTone`, `failCornerTone`; add `Stamp`,
  `resultStamp`, `stampWord`, `scoreLabel`)
- Modify: `lib/celebration.ts` (`Beats.stamp`; `beats(tier, segments, stamped = false)`)
- Modify: `theme/tokens.ts` (`stampMotion`; `sizes.stamp`; `typography.stamp`;
  `sizes.shareCard.stampScale`)
- Modify: `i18n/en.ts`, `es.ts`, `fr.ts`, `it.ts`, `de.ts`, `i18n/budgets.ts`
- Test: `lib/__tests__/resultsView.test.ts`, `lib/__tests__/celebration.test.ts`

**Interfaces:**

- Produces:
  - `export type Stamp = 'failed' | 'passed' | 'excellent';`
  - `export function resultStamp(level: RoundLevel, tier: ResultTier): Stamp | null`
  - `export function stampWord(stamp: Stamp, messages: Messages): string`
  - `export function scoreLabel(correct: number, attempted: number, stamp: Stamp | null, messages: Messages): string`
  - `Beats.stamp: number | null` and `beats(tier: ResultTier, segments: number, stamped?: boolean): Beats`
  - tokens `stampMotion: { fromScale: number; duration: number }`,
    `sizes.stamp: { rotate: number; border: number; innerBorder: number; inset: number; padX: number; padY: number; radius: number; innerRadius: number }`,
    `typography.stamp` (a text style), `sizes.shareCard.stampScale: number`
- Keeps, until Task 3 deletes them: `CornerTone` and `failCornerTone`, marked
  `/** @deprecated Task 3 removes this. */`, so every screen still typechecks between the
  two tasks.

- [ ] **Step 1: Failing tests for the stamp's choice and words**

Append to `lib/__tests__/resultsView.test.ts` (import `resultStamp`, `stampWord`,
`scoreLabel` beside the existing imports; `en` is the English catalog, imported as the
file's other tests do):

```ts
describe('resultStamp', () => {
  it('stamps an exam by its tier: Failed, Passed, or Excellent on a flawless one', () => {
    expect(resultStamp('exam', 'fail')).toBe('failed');
    expect(resultStamp('exam', 'passed')).toBe('passed');
    expect(resultStamp('exam', 'excellent')).toBe('excellent');
  });

  it('never stamps a level', () => {
    for (const level of [1, 2, 3] as const) {
      for (const tier of ['fail', 'passed', 'excellent'] as const) {
        expect(resultStamp(level, tier)).toBeNull();
      }
    }
  });
});

describe('stampWord', () => {
  it("reads each stamp's word from the catalog", () => {
    expect(stampWord('failed', en)).toBe('Failed');
    expect(stampWord('passed', en)).toBe('Passed');
    expect(stampWord('excellent', en)).toBe('Excellent');
  });
});

describe('scoreLabel', () => {
  it("speaks the score, then the stamp's word", () => {
    expect(scoreLabel(18, 23, 'failed', en)).toBe(`${en.common.scoreSpoken(18, 23)}, Failed`);
  });

  it('speaks only the score without a stamp', () => {
    expect(scoreLabel(8, 10, null, en)).toBe(en.common.scoreSpoken(8, 10));
  });
});
```

Delete the `describe('failCornerTone', …)` block and its import (it was added in this PR).
Run: `npx vitest run lib/__tests__/resultsView.test.ts`
Expected: FAIL (`resultStamp` is not exported).

- [ ] **Step 2: The copy**

`i18n/en.ts`, in `exam`, right after `toPass`:

```ts
    // The stamp beside an exam's score (spec 2026-12-07 §1, The stamp), drawn in
    // capitals inside a rectangle; a long word wraps to two lines. ≤ 16 chars
    stampFailed: 'Failed',
    // ≤ 16 chars
    stampPassed: 'Passed',
    // ≤ 16 chars
    stampExcellent: 'Excellent',
```

Mirror the three budgets in `i18n/budgets.ts` as its other `exam.*` entries are written.
The other catalogs, same keys, same place, these drafts (native review follows the task):

| Key              | es            | fr        | it         | de              |
| ---------------- | ------------- | --------- | ---------- | --------------- |
| `stampFailed`    | Suspenso      | Recalé    | Bocciato   | Nicht bestanden |
| `stampPassed`    | Aprobado      | Admis     | Promosso   | Bestanden       |
| `stampExcellent` | Sobresaliente | Excellent | Eccellente | Ausgezeichnet   |

French "Excellent" equals the English word; if `catalogs.test.ts` fails it as "left in
English", add the key to that test's existing allowlist of words that are the same in both
languages (read how the test does it) and say so in the report.

- [ ] **Step 3: The stamp's choice, words and label**

`lib/resultsView.ts`: after `resultTier`, add

```ts
/** The exam's stamp beside its score (spec 2026-12-07 §1, The stamp): its tier,
 *  with a fail read as Failed. A level is never stamped; it keeps its corner. */
export type Stamp = 'failed' | 'passed' | 'excellent';

export function resultStamp(level: RoundLevel, tier: ResultTier): Stamp | null {
  if (level !== 'exam') return null;
  return tier === 'fail' ? 'failed' : tier;
}

export function stampWord(stamp: Stamp, messages: Messages): string {
  const { exam } = messages;
  if (stamp === 'failed') return exam.stampFailed;
  return stamp === 'passed' ? exam.stampPassed : exam.stampExcellent;
}

/** The score's spoken label on Results: "18 of 23", then the stamp's word if any. */
export function scoreLabel(
  correct: number,
  attempted: number,
  stamp: Stamp | null,
  messages: Messages,
): string {
  const score = messages.common.scoreSpoken(correct, attempted);
  return stamp === null ? score : `${score}, ${stampWord(stamp, messages)}`;
}
```

Mark `CornerTone` and `failCornerTone` `/** @deprecated Task 3 removes this. */`.
Run: `npx vitest run lib/__tests__/resultsView.test.ts`
Expected: PASS.

- [ ] **Step 4: Failing tests for the stamp's beat**

Append to `lib/__tests__/celebration.test.ts` (import `stripEnd` if it is not imported;
`stampMotion` from `@/theme/tokens`):

```ts
describe("beats, with the exam's stamp", () => {
  it('has no stamp unless asked, so a level is unchanged', () => {
    expect(beats('fail', 10).stamp).toBeNull();
    expect(beats('passed', 10).stamp).toBeNull();
    expect(beats('excellent', 10).stamp).toBeNull();
  });

  it("lands a pass's stamp on the strike's beat, with the haptic as it lands", () => {
    const plain = beats('passed', 23);
    const stamped = beats('passed', 23, true);
    expect(stamped.stamp).toBe(plain.strike);
    expect(stamped.lands).toBe((plain.strike ?? 0) + stampMotion.duration);
    expect(stamped.end).toBe(plain.end);
  });

  it("lands a flawless exam's stamp on the strike's beat", () => {
    const plain = beats('excellent', 23);
    const stamped = beats('excellent', 23, true);
    expect(stamped.stamp).toBe(plain.strike);
    expect(stamped.lands).toBe((plain.strike ?? 0) + stampMotion.duration);
    expect(stamped.end).toBe(plain.end);
  });

  it("lands a fail's stamp once its strip has filled, silently, and waits for it", () => {
    const plain = beats('fail', 33);
    const stamped = beats('fail', 33, true);
    expect(stamped.stamp).toBe(stripEnd(33));
    expect(stamped.lands).toBeNull();
    expect(stamped.end).toBe(Math.max(plain.end, stripEnd(33) + stampMotion.duration));
    expect(stamped.title).toBe(plain.title);
  });
});
```

Run: `npx vitest run lib/__tests__/celebration.test.ts`
Expected: FAIL (`stamp` is undefined; `stampMotion` is not exported).

- [ ] **Step 5: The tokens**

`theme/tokens.ts`:

- Beside `strikeTiming`, add, with a comment in the file's style saying it is the exam's
  stamp landing (spec §1, The stamp), under the 300 ms rule:

  ```ts
  export const stampMotion = { fromScale: 1.6, duration: 180 } as const;
  ```

- In `sizes`, beside `corner`, add (the comment names each: the tilt in degrees, the outer
  border, the drawn inner rectangle's line, the gap between them, the word's padding inside
  the inner rectangle, and the two radii):

  ```ts
  stamp: { rotate: -8, border: 3, innerBorder: 1, inset: 3, padX: 10, padY: 4, radius: 6, innerRadius: 3 },
  ```

- In `typography`, beside `scoreDisplay`, add `stamp`: the display face the titles use
  (copy `fontFamily` from the token the Results title uses), `fontSize: 20`,
  `lineHeight: 22`, `letterSpacing: 2`, `textTransform: 'uppercase'`, `textAlign: 'center'`.
- In `sizes.shareCard`, add `stampScale: 1.4` with a comment: the picture's stamp is drawn
  this much larger than Results', before the card's own scale.

- [ ] **Step 6: The beat**

`lib/celebration.ts`:

- `Beats` gains, after `strike`:
  ```ts
  /** The exam's stamp starts to land (spec §1, The stamp). Null without a stamp. */
  stamp: number | null;
  ```
- `beats(tier: ResultTier, segments: number, stamped = false): Beats`, importing
  `stampMotion`:
  - flawless: `stamp: stamped ? s : null`, and `lands: stamped ? s + stampMotion.duration : <today's>`.
  - pass: `stamp: stamped ? beat : null`, `lands: stamped ? beat + stampMotion.duration : <today's>`.
  - fail: `stamp: stamped ? stripEnd(segments) : null`, `lands: null`, and
    `end: stamped ? Math.max(tl.celebrated, stripEnd(segments) + stampMotion.duration) : tl.celebrated` (the fail's `shift` is 0).
- Extend the file's header comment by one sentence: the exam's stamp lands at the strike's
  beat, or once a fail's strip has filled.

Run: `npx vitest run lib/__tests__/celebration.test.ts lib/__tests__/resultsView.test.ts`
Expected: PASS, every pre-existing expectation untouched.

- [ ] **Step 7: Verify and commit**

Run: `npm run typecheck && npm run lint && npx vitest run lib i18n`
Expected: clean; all pass (the i18n catalog, budget and translation tests included).

```bash
git add lib/resultsView.ts lib/celebration.ts lib/__tests__/resultsView.test.ts lib/__tests__/celebration.test.ts theme/tokens.ts i18n/en.ts i18n/es.ts i18n/fr.ts i18n/it.ts i18n/de.ts i18n/budgets.ts
git commit -m "feat(exam): the stamp's choice, words and beat (#303)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

(Add any test allowlist file Step 2 needed.)

---

### Task 3: The stamp on Results and on the picture

**Files:**

- Create: `components/ExamStamp.tsx`
- Modify: `components/ResultScore.tsx`, `components/ResultsHeader.tsx`,
  `hooks/useCelebration.ts`, `components/ShareCard.tsx`, `lib/shareResult.ts`,
  `app/play/[squadId]/exam/results.tsx`, `app/play/[squadId]/[level]/results.tsx`,
  `lib/resultsView.ts` (delete `CornerTone`, `failCornerTone`)
- Test: `lib/__tests__/shareResult.test.ts`

**Interfaces:**

- Consumes (Task 2): `Stamp`, `resultStamp`, `stampWord`, `scoreLabel`, `Beats.stamp`,
  `beats(tier, segments, stamped)`, `stampMotion`, `sizes.stamp`, `typography.stamp`,
  `sizes.shareCard.stampScale`.
- Produces:
  - `ExamStamp({ stamp, palette, scale = 1, landAt, settled }: { stamp: Stamp; palette?: Palette; scale?: number; landAt: number | null; settled: boolean })`
  - `ShareCardView.stamp: Stamp | null` in place of `failTone`
  - `useCelebration(tier, segments, scoreSpoken, stamped = false)`

- [ ] **Step 1: Failing test for the picture's view**

In `lib/__tests__/shareResult.test.ts`, the two assertions on `failTone` (added in this
PR: `failTone: 'miss'` in the failed exam's expected view, and
`expect(view.failTone).toBe('muted')` for a level) become `stamp: 'failed'` and
`expect(view.stamp).toBeNull()`. Add to the exam `describe`:

```ts
it("stamps a passed exam's picture Passed and a flawless one Excellent", () => {
  // build a 23-item exam input as the describe's other tests do, with 20 right, then 23
  expect(shareCardView(passedExam, en).stamp).toBe('passed');
  expect(shareCardView(flawlessExam, en).stamp).toBe('excellent');
});
```

(Build `passedExam` and `flawlessExam` with the describe's existing helper.)
Run: `npx vitest run lib/__tests__/shareResult.test.ts`
Expected: FAIL (`stamp` is undefined).

- [ ] **Step 2: The view model**

`lib/shareResult.ts`: `ShareCardView` drops `failTone` and gains

```ts
/** The exam's stamp, in place of the corner (spec 2026-12-07 §1, The stamp); null on a level. */
stamp: Stamp | null;
```

`shareCardView` sets `stamp: resultStamp(level, tier)`; drop the `failCornerTone` and
`CornerTone` imports.
Run: `npx vitest run lib/__tests__/shareResult.test.ts`
Expected: PASS.

- [ ] **Step 3: `components/ExamStamp.tsx`**

A rubber stamp, drawn with Views and Text only (no SVG, no image):

- Colour by stamp, from `palette ?? useThemeColors()` (call the hook unconditionally):
  `failed` → `error`, `passed` → `accentLine`, `excellent` → `success`.
- Outer `Animated.View`: `borderWidth: sizes.stamp.border * scale`, `borderRadius:
sizes.stamp.radius * scale`, `padding: sizes.stamp.inset * scale`, the colour as
  `borderColor`, `transform: [{ rotate: \`${sizes.stamp.rotate}deg\` }, { scale: land }]`and`opacity`. `flexShrink: 1` so a long word can wrap.
- Inner `View`: `borderWidth: sizes.stamp.innerBorder * scale`, `borderRadius:
sizes.stamp.innerRadius * scale`, `paddingHorizontal: sizes.stamp.padX * scale`,
  `paddingVertical: sizes.stamp.padY * scale`.
- `Text`: `typography.stamp` scaled (`fontSize`, `lineHeight`, `letterSpacing` times
  `scale`), the colour, `numberOfLines={2}`, `maxFontSizeMultiplier={fontScaleCap.display}`,
  the word from `stampWord(stamp, t)` (`t = useT()`).
- The whole stamp is decorative to screen readers (`accessibilityElementsHidden`,
  `importantForAccessibility="no-hide-descendants"`): the score's label speaks it.
- Landing: when `settled` or `landAt === null`, scale 1 and opacity 1 from the first frame.
  Otherwise start at `stampMotion.fromScale` and opacity 0, then
  `withDelay(landAt, withTiming(1, { duration: stampMotion.duration, easing: Easing.out(Easing.quad) }))`
  for both. Cancel on unmount. Keep it to Reanimated, as `ResultScore`'s pop is.
- Header comment: what it is, that only the exam is stamped, and where it is drawn.

- [ ] **Step 4: Results**

- `ResultScore`: replace `failTone: CornerTone` with `stamp: Stamp | null` and
  `stampAt: number | null`. With a stamp: no corner bars and no strike; render
  `<ExamStamp stamp={stamp} landAt={stampAt} settled={settled} />` in the row after the
  tail, wrapped in a `View` with `alignSelf: 'center'`, `marginLeft: spacing.md`,
  `flexShrink: 1`; the row's `paddingRight` for the corner applies only without a stamp.
  Without a stamp, everything is as 2.0 drew it (bars in `textMuted`). The flawless pop at
  `strikeAt` stays. `accessibilityLabel={scoreLabel(correct, attempted, stamp, t)}`.
  Update the header comment (no red corner; the exam's stamp).
- `ResultsHeader`: replace `failTone` with `stamp: Stamp | null`, passing
  `stamp` and `stampAt={beats.stamp}` to `ResultScore`.
- `useCelebration(tier, segments, scoreSpoken, stamped = false)` passes `stamped` to
  `beats`. The haptic still fires at `timeline.lands`, so a stamped pass buzzes as its
  stamp lands, and a fail does not.
- `app/play/[squadId]/exam/results.tsx`: `stamp = resultStamp('exam', tier)`; pass
  `stamped: true` to `useCelebration` and `stamp` to `ResultsHeader`; drop
  `failCornerTone`; fix the comment at ~line 36.
- `app/play/[squadId]/[level]/results.tsx`: drop `failTone={failCornerTone(level)}` and the
  import; pass `stamp={null}`.
- `lib/resultsView.ts`: delete `CornerTone` and `failCornerTone`.

- [ ] **Step 5: The picture**

`components/ShareCard.tsx`: with `view.stamp`, draw
`<ExamStamp stamp={view.stamp} palette={colors} scale={k * card.stampScale} landAt={null} settled />`
where the corner was, in the score row as on Results (centred, `marginLeft: spacing.md * k`),
and no corner; the score row's corner padding applies only without a stamp. Without a stamp
(a level), the corner's bars are `colors.border` as in 2.0. Update the comments at ~42 and
~84.

- [ ] **Step 6: Verify and commit**

Run: `npm run typecheck && npm run lint && npx vitest run lib hooks components`
Expected: clean; all pass. `git grep -n "failCornerTone\|CornerTone\|failTone"` finds
nothing outside `docs/superpowers/plans/`.

```bash
git add components/ExamStamp.tsx components/ResultScore.tsx components/ResultsHeader.tsx hooks/useCelebration.ts components/ShareCard.tsx lib/shareResult.ts lib/resultsView.ts lib/__tests__/shareResult.test.ts "app/play/[squadId]/exam/results.tsx" "app/play/[squadId]/[level]/results.tsx"
git commit -m "feat(exam): a stamp in place of the corner on exam Results and its picture (#303)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: The captures, SCREENS.md and the CHANGELOG

**Files:**

- Modify: `design/screens/10-exam-results*.png` (re-captured)
- Modify: `design/SCREENS.md`, `CHANGELOG.md`

- [ ] **Step 1: Capture**

Run `npm run shots` in the background (about 15 minutes; it serves Expo web itself). Then
`node .superpowers/sdd/pngdiff.mjs HEAD` lists every changed PNG.

- [ ] **Step 2: Keep only the exam's**

Expected changes: the five `10-exam-results{,-failed,-share,-flawless}{,-light}.png` and
`10-exam-results-share-text*` only if the sheet's picture shows through (it should not).
Restore with `git checkout --` the known drift: `01-home*`, `01e-*`, `01f-*`,
`05b-study-tip-*`, `06-question-l1*`, `06b-*`, and `09-results-flawless{,-light}` **only**
if its diff is the same Yamal-photo change as before (≈6,786 px, inside one 100×100 box).
Any other `09-*` change: stop and report it.

Look at each kept PNG: the failed exam has a red FAILED stamp beside `18/23` and no
corner; the passed exam a violet PASSED stamp and no strike; the flawless exam a green
EXCELLENT stamp and no strike, with its wall and circles; the picture a red FAILED stamp
beside `18/23` and no corner. Light twins: the same.

- [ ] **Step 3: SCREENS.md**

In the route table's exam Results row and the prose paragraph about the exam's captures,
replace the corner wording (the strike on a pass, the corner's bars in red on a fail, the
red corner on the picture) with the stamp: FAILED in red, PASSED in violet, EXCELLENT in
green, beside the score. Run `npx prettier --write design/SCREENS.md`.

- [ ] **Step 4: CHANGELOG**

The 2.1.0 Exam mode line becomes: "… with every answer revealed at the end. It passes at
80%, its Results stamp it Failed, Passed or Excellent, and its result can be shared as a
picture or text (#303)."

- [ ] **Step 5: Check and commit**

Run: `npm run check`
Expected: exit 0.

```bash
git add design/SCREENS.md CHANGELOG.md design/screens/10-exam-results*.png
git commit -m "docs(screens): the exam's stamp on Results and its picture (#303)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Copy review (controller)

After Task 2: a fresh native-language reviewer per language (es, fr for France, it, de)
reads the three stamp words in context, together with the store listing's rewritten Exam
mode lines (controller's own change, from the owner's review). Fixes go in one commit.

### Finish

1. A whole-branch review of the commits from the spec change (`d3cfdfe5`) to `HEAD`.
2. `npm run check` on the final commit, its output reported.
3. Push `feat/exam-mode` to PR #303; reply in each review thread; update the PR body
   (the stamp, `privacy/2.1/`, the listing lines, the re-captured screens).
