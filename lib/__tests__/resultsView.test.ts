import { describe, expect, it } from 'vitest';
import { en } from '@/i18n/en';
import type { QuestionPart } from '@/lib/questionEngine';
import {
  examStamp,
  isFlawless,
  missedLine,
  missedSpoken,
  resultActions,
  resultCopy,
  resultStamp,
  resultTier,
  scoreLabel,
  stampText,
  stampWord,
  timeBox,
} from '../resultsView';
import { CATALOGS } from '@/i18n/catalogs';
import { fontScaleCap, sizes, typography } from '@/theme/tokens';
import { fontAdvances } from './fontAdvances';
import { passMark } from '@/lib/scoring';
import type { QuestionResult } from '@/stores/session';

// Invariant 10 (SCREENS.md, spec §3.2): the main button differs by pass/fail
// and by whether a level is left; Study is always the second; retry becomes
// an icon whenever it is not the main button.
describe('resultActions', () => {
  it('retries a failed round, with Study as the second action and no retry icon', () => {
    expect(resultActions(false, true)).toEqual({
      primary: 'retry',
      secondary: 'study',
      retryIcon: false,
    });
    expect(resultActions(false, false)).toEqual({
      primary: 'retry',
      secondary: 'study',
      retryIcon: false,
    });
  });

  it('plays the next level after a pass below level 3, retry as an icon', () => {
    expect(resultActions(true, true)).toEqual({
      primary: 'nextLevel',
      secondary: 'study',
      retryIcon: true,
    });
  });

  it('chooses a different team after a pass at level 3, retry as an icon', () => {
    expect(resultActions(true, false)).toEqual({
      primary: 'chooseTeam',
      secondary: 'study',
      retryIcon: true,
    });
  });

  it('never offers the same thing twice', () => {
    for (const passed of [true, false]) {
      for (const hasNext of [true, false]) {
        const { primary, retryIcon } = resultActions(passed, hasNext);
        expect(primary === 'retry' && retryIcon, `${passed}/${hasNext}`).toBe(false);
      }
    }
  });
});

describe('resultCopy', () => {
  const base = { level: 2, hasNextLevel: true, teamName: 'Spain', season: '2026' };

  it('fail: what to learn, and the score that unlocks the next level', () => {
    expect(resultCopy({ ...base, tier: 'fail' }, en)).toEqual({
      title: 'These are the ones to learn',
      verdict: 'Score 8/10 to unlock level 3.',
      verdictSpoken: 'Score 8 of 10 to unlock level 3.',
    });
  });

  it('fail on level 3: the score that clears it', () => {
    expect(resultCopy({ ...base, level: 3, hasNextLevel: false, tier: 'fail' }, en).verdict).toBe(
      'Score 8/10 to clear level 3.',
    );
  });

  it('speaks the target in words, since "8/10" can be read as a date', () => {
    expect(resultCopy({ ...base, tier: 'fail' }, en).verdictSpoken).toBe(
      'Score 8 of 10 to unlock level 3.',
    );
    expect(
      resultCopy({ ...base, level: 3, hasNextLevel: false, tier: 'fail' }, en).verdictSpoken,
    ).toBe('Score 8 of 10 to clear level 3.');
  });

  it('takes the last level from hasNextLevel, as the actions do, not from the level number', () => {
    expect(resultCopy({ ...base, hasNextLevel: false, tier: 'fail' }, en).verdict).toBe(
      'Score 8/10 to clear level 2.',
    );
  });

  it('passed: the level cleared', () => {
    expect(resultCopy({ ...base, tier: 'passed' }, en)).toEqual({
      title: 'Level 2 cleared',
      verdict: 'You knew most of the starting XI.',
    });
  });

  it('10/10: a la escuadra, with the team, season and level', () => {
    expect(resultCopy({ ...base, tier: 'excellent' }, en)).toEqual({
      title: 'A la escuadra',
      verdict: 'Spain · 2026, level 2. Nothing missed.',
    });
  });
});

describe('missedLine', () => {
  // The first wrong part decides the line; the rest were never asked.
  function missed(parts: QuestionPart[], picks: number[]): QuestionResult {
    return {
      question: {
        playerId: 'p',
        playerName: 'Ferran Torres',
        memberNo: 7,
        age: 26,
        position: 'MF',
        affiliation: 'Barcelona',
        parts,
      },
      parts: parts.map((p, i) => {
        const pick = picks[i];
        return pick === undefined ? null : { pickedIndex: pick, correct: pick === p.correctIndex };
      }),
      correct: false,
    };
  }
  const name: QuestionPart = {
    kind: 'name',
    options: ['Marc Pubill', 'Ferran Torres'],
    correctIndex: 1,
  };
  const pos: QuestionPart = {
    kind: 'position',
    options: ['GK', 'DF', 'MF', 'FW'],
    correctIndex: 2,
  };
  const club: QuestionPart = { kind: 'club', options: ['Arsenal', 'Barcelona'], correctIndex: 1 };
  const nat: QuestionPart = { kind: 'nationality', options: ['France', 'Spain'], correctIndex: 1 };

  it('names the wrong pick on the name', () => {
    expect(missedLine(missed([name], [0]), 'en', en)).toBe('You picked Marc Pubill');
  });

  it('says the name was right when the position was wrong', () => {
    expect(missedLine(missed([name, pos], [1, 3]), 'en', en)).toBe(
      'Name right · position is MF, you said FW',
    );
  });

  it('says name and position were right when the club or nationality was wrong', () => {
    expect(missedLine(missed([name, pos, club], [1, 2, 0]), 'en', en)).toBe(
      'Name and position right · club is Barcelona, you said Arsenal',
    );
    expect(missedLine(missed([name, pos, nat], [1, 2, 0]), 'en', en)).toBe(
      'Name and position right · nationality is Spain, you said France',
    );
  });

  it('draws the position codes from the catalog', () => {
    const spanish = { ...en, positionCodes: { GK: 'POR', DF: 'DEF', MF: 'MED', FW: 'DEL' } };
    expect(missedLine(missed([name, pos], [1, 3]), 'en', spanish)).toBe(
      'Name right · position is MED, you said DEL',
    );
  });

  it('is empty for a question with no wrong part', () => {
    expect(missedLine(missed([name], [1]), 'en', en)).toBe('');
  });

  // The card's spoken label: a screen reader spells a position code out (#187).
  describe('missedSpoken', () => {
    it('names a position by its word', () => {
      expect(missedSpoken(missed([name, pos], [1, 3]), 'en', en)).toBe(
        'Name right · position is Midfield, you said Forward',
      );
    });

    it('reads every other part as the card shows it', () => {
      expect(missedSpoken(missed([name], [0]), 'en', en)).toBe('You picked Marc Pubill');
      expect(missedSpoken(missed([name, pos, club], [1, 2, 0]), 'en', en)).toBe(
        'Name and position right · club is Barcelona, you said Arsenal',
      );
    });
  });
});

describe('isFlawless', () => {
  it('is true for a full round with every question correct', () => {
    expect(isFlawless(10, 10)).toBe(true);
  });

  it('is false when a single question was missed', () => {
    expect(isFlawless(9, 10)).toBe(false);
  });

  it('is false for a round with nothing attempted', () => {
    // 0/0 is vacuously "all correct" — guard against celebrating an empty round.
    expect(isFlawless(0, 0)).toBe(false);
  });

  it('is true for a short but complete round', () => {
    expect(isFlawless(3, 3)).toBe(true);
  });
});

describe('resultTier', () => {
  it('is excellent for a flawless round', () => {
    expect(resultTier(10, 10)).toBe('excellent');
  });

  it('is passed at the pass threshold but short of flawless', () => {
    expect(resultTier(8, 10)).toBe('passed');
    expect(resultTier(9, 10)).toBe('passed');
  });

  it('is fail below the pass threshold', () => {
    expect(resultTier(7, 10)).toBe('fail');
  });

  it('is fail for a round with nothing attempted', () => {
    expect(resultTier(0, 0)).toBe('fail');
  });

  it('tracks PASS_RATIO rather than a hardcoded score', () => {
    // If the pass bar ever moves (e.g. to 5/10), the tier split moves with
    // it automatically — this pins that behaviour rather than a literal 8.
    expect(resultTier(5, 10)).toBe('fail');
  });
});

describe('timeBox', () => {
  const NOW = '2026-12-01';
  const OLD = '2026-10-01';

  it('a first round: its time, and itself as the best', () => {
    expect(timeBox(undefined, { score: 7, ms: 100_000 }, NOW)).toEqual({
      ms: 100_000,
      newBest: false,
      other: { kind: 'yourBest', score: 7, total: 10, ms: 100_000 },
    });
  });

  it('a round below the best: its time, and the best', () => {
    const best = { score: 9, squadUpdated: NOW, ms: 80_000 };
    expect(timeBox(best, { score: 8, ms: 60_000 }, NOW)).toEqual({
      ms: 60_000,
      newBest: false,
      other: { kind: 'yourBest', score: 9, total: 10, ms: 80_000 },
    });
  });

  it('a new best: tagged, with the best it beat', () => {
    const best = { score: 9, squadUpdated: NOW, ms: 80_000 };
    expect(timeBox(best, { score: 9, ms: 70_000 }, NOW)).toEqual({
      ms: 70_000,
      newBest: true,
      other: { kind: 'before', score: 9, total: 10, ms: 80_000 },
    });
  });

  it('an equal score in a slower time keeps the best', () => {
    const best = { score: 9, squadUpdated: NOW, ms: 80_000 };
    expect(timeBox(best, { score: 9, ms: 95_000 }, NOW)).toEqual({
      ms: 95_000,
      newBest: false,
      other: { kind: 'yourBest', score: 9, total: 10, ms: 80_000 },
    });
  });

  it('an equal score that adds a time to a best with none is a new best, as the best changed', () => {
    const timeless = { score: 9, squadUpdated: NOW };
    expect(timeBox(timeless, { score: 9, ms: 95_000 }, NOW)).toEqual({
      ms: 95_000,
      newBest: true,
      other: { kind: 'before', score: 9, total: 10 },
    });
  });

  it('a lower round against a best with no time keeps that best', () => {
    const timeless = { score: 9, squadUpdated: NOW };
    expect(timeBox(timeless, { score: 8, ms: 20_000 }, NOW)).toEqual({
      ms: 20_000,
      newBest: false,
      other: { kind: 'yourBest', score: 9, total: 10 },
    });
  });

  it('a best from before the squad changed is not shown as beaten', () => {
    const old = { score: 10, squadUpdated: OLD };
    expect(timeBox(old, { score: 6, ms: 90_000 }, NOW)).toEqual({
      ms: 90_000,
      newBest: false,
      other: { kind: 'yourBest', score: 6, total: 10, ms: 90_000 },
    });
  });

  it("an exam's totals", () => {
    const best = { score: 20, squadUpdated: NOW, ms: 400_000, total: 27 };
    expect(timeBox(best, { score: 23, ms: 300_000, total: 27 }, NOW).other).toEqual({
      kind: 'before',
      score: 20,
      total: 27,
      ms: 400_000,
    });
  });
});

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

describe('examStamp', () => {
  it("stamps an exam's score as its Results did, at the pass mark", () => {
    const mark = passMark(31);
    expect(examStamp(mark - 1, 31)).toBe('failed');
    expect(examStamp(mark, 31)).toBe('passed');
    expect(examStamp(31, 31)).toBe('excellent');
    expect(examStamp(0, 23)).toBe('failed');
  });
});

describe('stampWord', () => {
  it("reads each stamp's word from the catalog", () => {
    expect(stampWord('failed', en)).toBe('Failed');
    expect(stampWord('passed', en)).toBe('Passed');
    expect(stampWord('excellent', en)).toBe('Excellent');
  });
});

describe('stampText', () => {
  it('sets a word of up to `maxLetters` letters on one line, at full size', () => {
    expect(stampText('Excellent', 9)).toEqual({ text: 'Excellent', fit: 1 });
    expect(stampText('Failed', 9)).toEqual({ text: 'Failed', fit: 1 });
  });

  it('breaks only between words, one line per word that would not fit beside the last', () => {
    expect(stampText('Nicht bestanden', 9)).toEqual({ text: 'Nicht\nbestanden', fit: 1 });
    expect(stampText('Non superato', 9)).toEqual({ text: 'Non\nsuperato', fit: 1 });
    expect(stampText('Non superato', 12)).toEqual({ text: 'Non superato', fit: 1 });
  });

  it('shrinks a longer word to `maxLetters` letters wide rather than break it', () => {
    expect(stampText('Sobresaliente', 9)).toEqual({ text: 'Sobresaliente', fit: 9 / 13 });
    expect(stampText('Ausgezeichnet', 9)).toEqual({ text: 'Ausgezeichnet', fit: 9 / 13 });
  });

  it('counts the letters as the stamp sets them, in capitals', () => {
    // ß is SS in capitals: 10 letters.
    expect(stampText('Großartig', 9).fit).toBe(9 / 10);
  });

  it("never breaks a catalog's stamp word, keeps every line to `maxLetters` wide, and never sets one below 10 pt", () => {
    const { maxLetters } = sizes.stamp;
    // The app's smallest type: the picker's rail letters, 10 pt. At `maxLetters` 10 the stamp's 13 pt reaches it
    // at 13 letters, so a 14-letter word fails.
    const floor = typography.railLetter.fontSize;
    expect(floor).toBe(10);
    for (const [language, messages] of Object.entries(CATALOGS)) {
      for (const stamp of ['failed', 'passed', 'excellent'] as const) {
        const word = stampWord(stamp, messages);
        const { text, fit } = stampText(word, maxLetters);
        expect(text.split(/\s+/), `${language} ${stamp}`).toEqual(word.split(/\s+/));
        expect(typography.stamp.fontSize * fit, `${language} ${word}`).toBeGreaterThanOrEqual(
          floor,
        );
        for (const line of text.split('\n')) {
          expect(line.toUpperCase().length * fit, `${language} ${line}`).toBeLessThanOrEqual(
            maxLetters,
          );
        }
      }
    }
  });

  // A picture-only exception to the 10 pt floor: the picture scales the whole stamp
  // by `stampScale`, so its two 13-letter words set at 8.5 pt on its 360 pt layout.
  // It is one fixed image, and its stamp reads by its frame and colour first.
  // Results keeps the floor, in the test above. The accepted 8.5 pt is pinned here,
  // so a smaller `stampScale` or a longer word fails rather than shrinking further.
  it("sets a catalog's stamp words on the share picture at 8.5 pt or more: the picture's accepted exception", () => {
    const { maxLetters } = sizes.stamp;
    const { stampScale } = sizes.shareCard;
    const floor = 8.5;
    for (const [language, messages] of Object.entries(CATALOGS)) {
      for (const stamp of ['failed', 'passed', 'excellent'] as const) {
        const word = stampWord(stamp, messages);
        const { fit } = stampText(word, maxLetters);
        expect(
          typography.stamp.fontSize * fit * stampScale,
          `${language} ${word}`,
        ).toBeGreaterThanOrEqual(floor);
      }
    }
  });

  it("sets no catalog's stamp wider than `sizes.stamp.maxWidth`, measured from the face", () => {
    const box = sizes.stamp;
    const type = typography.stamp;
    const advance = fontAdvances(
      new URL(`../../assets/fonts/archivo/${type.fontFamily}.ttf`, import.meta.url),
    );
    // Each side: the outer border, the gap, the drawn line and the word's padding.
    const frame = 2 * (box.border + box.inset + box.innerBorder + box.padX);
    for (const [language, messages] of Object.entries(CATALOGS)) {
      for (const stamp of ['failed', 'passed', 'excellent'] as const) {
        const { text, fit } = stampText(stampWord(stamp, messages), box.maxLetters);
        for (const line of text.split('\n')) {
          // Every letter at the fitted size, with the tracking after it, as the stamp sets it.
          const letters = [...line.toUpperCase()].reduce(
            (width, char) => width + (advance(char) * type.fontSize + type.letterSpacing) * fit,
            0,
          );
          expect(letters + frame, `${language} ${line}`).toBeLessThanOrEqual(box.maxWidth);
        }
      }
    }
  });

  it('leaves `sizes.stamp.room` wide enough for a `maxWidth` stamp at `fontScaleCap.display`', () => {
    const box = sizes.stamp;
    // The frame is fixed; only the text between it grows with the system's text size.
    const frame = 2 * (box.border + box.inset + box.innerBorder + box.padX);
    expect(box.room).toBeGreaterThanOrEqual((box.maxWidth - frame) * fontScaleCap.display + frame);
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
