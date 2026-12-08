import { describe, expect, it } from 'vitest';
import { examChoices, examSlots, matchSplit, pressIgnored } from '@/lib/examView';
import type { Question } from '@/lib/questionEngine';
import type { QuestionResult } from '@/stores/session';
import { durations } from '@/theme/tokens';

describe('examChoices', () => {
  it("orders names A–Z in the app's language", () => {
    const part = {
      kind: 'name' as const,
      options: ['Pedri', 'Álvaro Morata', 'Busquets'],
      correctIndex: 0,
    };
    expect(examChoices(part, 'es').map((c) => c.label)).toEqual([
      'Álvaro Morata',
      'Busquets',
      'Pedri',
    ]);
    expect(examChoices(part, 'es').map((c) => c.index)).toEqual([1, 2, 0]);
  });

  it("shows nationalities in the app's language, ordered in it", () => {
    const part = { kind: 'nationality' as const, options: ['Spain', 'Germany'], correctIndex: 0 };
    expect(examChoices(part, 'es').map((c) => c.label)).toEqual(['Alemania', 'España']);
  });

  it('keeps the club pool in its order: most players first', () => {
    const part = {
      kind: 'club' as const,
      options: ['Real Madrid', 'Rennes', 'Arsenal'],
      correctIndex: 0,
    };
    expect(examChoices(part, 'en').map((c) => c.label)).toEqual([
      'Real Madrid',
      'Rennes',
      'Arsenal',
    ]);
  });
});

describe('examSlots', () => {
  const question: Question = {
    playerId: 'p',
    playerName: 'Pedri',
    memberNo: 20,
    age: null,
    position: 'MF',
    affiliation: 'Barcelona',
    parts: [
      { kind: 'name', options: ['Pedri', 'Gavi'], correctIndex: 0 },
      { kind: 'position', options: ['GK', 'DF', 'MF', 'FW'], correctIndex: 2 },
      { kind: 'club', options: ['Barcelona'], correctIndex: 0 },
    ],
  };

  it('shows what was given in plain text, never a verdict, then the part asked, then the rest', () => {
    const result: QuestionResult = {
      question,
      parts: [{ pickedIndex: 1, correct: false }, null, null],
      correct: null,
    };
    // A slot keeps the English value, as the level's chips do, so SlotChip can
    // look up a flag and translate a nationality as it draws it.
    expect(examSlots(question, result, 1)).toEqual([
      { key: 'NAME', state: 'given', value: 'Gavi' },
      { key: 'POS', state: 'active', value: null },
      { key: 'CLUB', state: 'pending', value: null },
    ]);
  });
});

describe('matchSplit', () => {
  it('splits a label at the typed prefix of its first word', () => {
    expect(matchSplit('Marc Cucurella', 'ma')).toEqual(['', 'Ma', 'rc Cucurella']);
    expect(matchSplit('Real Madrid', 'RE')).toEqual(['', 'Re', 'al Madrid']);
  });

  it('finds the prefix of a later word, past accents and separators', () => {
    expect(matchSplit('Vinícius Júnior', 'jun')).toEqual(['Vinícius ', 'Jún', 'ior']);
    expect(matchSplit('Vinícius Júnior', 'vinicius j')).toEqual(['', 'Vinícius J', 'únior']);
    expect(matchSplit('Jean-Philippe Mateta', 'phi')).toEqual(['Jean-', 'Phi', 'lippe Mateta']);
    expect(matchSplit('Martin Ødegaard', 'ode')).toEqual(['Martin ', 'Øde', 'gaard']);
  });

  it('leaves a label whole when nothing matches', () => {
    expect(matchSplit('Pedri', 'zz')).toEqual(['Pedri', '', '']);
    expect(matchSplit('Pedri', 'p')).toEqual(['Pedri', '', '']);
  });
});

describe('pressIgnored', () => {
  it('ignores a press just after the part appeared, the double tap', () => {
    expect(pressIgnored(1_000, 1_000)).toBe(true);
    expect(pressIgnored(1_000 + durations.examPartGuard - 1, 1_000)).toBe(true);
  });

  it('takes a press once the guard has passed', () => {
    expect(pressIgnored(1_000 + durations.examPartGuard, 1_000)).toBe(false);
    expect(pressIgnored(1_000 + durations.examPartGuard * 10, 1_000)).toBe(false);
  });
});
