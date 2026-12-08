import { describe, expect, it } from 'vitest';
import { en } from '@/i18n/en';
import { examGroups, examPartRows, examResultCopy, examRightLine } from '@/lib/examResultsView';
import type { Question } from '@/lib/questionEngine';
import type { QuestionResult } from '@/stores/session';

const question = (no: number, name: string, position: string, club: string): Question => ({
  playerId: name.toLowerCase(),
  playerName: name,
  memberNo: no,
  age: null,
  position: position as Question['position'],
  affiliation: club,
  parts: [
    {
      kind: 'name',
      options: ['Pedri', 'Gavi', 'Marc Roca'],
      correctIndex: ['Pedri', 'Gavi', 'Marc Roca'].indexOf(name),
    },
    {
      kind: 'position',
      options: ['GK', 'DF', 'MF', 'FW'],
      correctIndex: ['GK', 'DF', 'MF', 'FW'].indexOf(position),
    },
    {
      kind: 'club',
      options: ['Barcelona', 'Real Betis'],
      correctIndex: ['Barcelona', 'Real Betis'].indexOf(club),
    },
  ],
});
const answered = (q: Question, picks: (number | null)[], dontKnowAt?: number): QuestionResult => {
  const parts = q.parts.map((part, i) => {
    const picked = picks[i];
    return picked === null || picked === undefined
      ? null
      : { pickedIndex: picked, correct: picked === part.correctIndex };
  });
  const correct = dontKnowAt === undefined && parts.every((p) => p?.correct === true);
  return { question: q, parts, correct, ...(dontKnowAt === undefined ? {} : { dontKnowAt }) };
};

const pedri = question(20, 'Pedri', 'MF', 'Barcelona');
const gavi = question(9, 'Gavi', 'MF', 'Barcelona');
const roca = question(3, 'Marc Roca', 'MF', 'Real Betis');

describe('examGroups', () => {
  it('puts the misses first, each group by shirt number', () => {
    const results = [
      answered(pedri, [0, 2, 0]),
      answered(gavi, [1, 1, 0]),
      answered(roca, [null, null, null], 0),
    ];
    const { missed, right } = examGroups(results);
    expect(missed.map((r) => r.question.memberNo)).toEqual([3, 9]);
    expect(right.map((r) => r.question.memberNo)).toEqual([20]);
  });
});

describe('examPartRows', () => {
  it('shows each part right, or what was given after the right answer', () => {
    expect(examPartRows(answered(gavi, [1, 1, 0]), 'en', en)).toEqual([
      { key: 'NAME', state: 'right', value: 'Gavi', note: null, spoken: 'Name: Gavi, right' },
      {
        key: 'POS',
        state: 'wrong',
        value: 'MF',
        note: 'you: DF',
        spoken: 'Position: Midfield, you said Defender',
      },
      {
        key: 'CLUB',
        state: 'right',
        value: 'Barcelona',
        note: null,
        spoken: 'Club: Barcelona, right',
      },
    ]);
  });

  it('leaves a wrong name to the card title, and shows only what was given', () => {
    const [name] = examPartRows(answered(pedri, [1, 2, 0]), 'en', en);
    expect(name).toEqual({
      key: 'NAME',
      state: 'wrong',
      value: '',
      note: 'you: Gavi',
      spoken: 'Name: Pedri, you said Gavi',
    });
  });

  it("gives Don't know one row, then the right values of the parts it skipped", () => {
    expect(examPartRows(answered(roca, [null, null, null], 0), 'en', en)).toEqual([
      {
        key: 'NAME',
        state: 'dontKnow',
        value: '',
        note: "Don't know",
        spoken: "Name: Marc Roca, you said Don't know",
      },
      {
        key: 'POS',
        state: 'notAsked',
        value: 'MF',
        note: null,
        spoken: 'Position: Midfield, not asked',
      },
      {
        key: 'CLUB',
        state: 'notAsked',
        value: 'Real Betis',
        note: null,
        spoken: 'Club: Real Betis, not asked',
      },
    ]);
  });

  it("shows Don't know after the right value on a later part", () => {
    const rows = examPartRows(answered(roca, [2, null, null], 1), 'en', en);
    expect(rows[1]).toEqual({
      key: 'POS',
      state: 'dontKnow',
      value: 'MF',
      note: "Don't know",
      spoken: "Position: Midfield, you said Don't know",
    });
  });
});

describe('examRightLine', () => {
  it('reads the position and the club, a position by its word when spoken', () => {
    expect(examRightLine(answered(pedri, [0, 2, 0]), 'en', en)).toEqual({
      text: 'MF · Barcelona',
      spoken: 'Midfield, Barcelona',
    });
  });

  it('reads only the position for a nation free agent, with no club part', () => {
    const freeAgent = { ...gavi, parts: gavi.parts.filter((part) => part.kind !== 'club') };
    expect(examRightLine(answered(freeAgent, [1, 2]), 'en', en)).toEqual({
      text: 'MF',
      spoken: 'Midfield',
    });
  });
});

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
