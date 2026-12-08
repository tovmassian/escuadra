import { en } from '@/i18n/en';
import { creditParts, photoCreditRows, photoFor, roundPhotoUrls } from '@/lib/photos';
import type { QuestionResult } from '@/stores/session';
import type { PhotoCredit, Player } from '@/types/squad';
import { describe, expect, it } from 'vitest';

const credit: PhotoCredit = {
  file: 'X.jpg',
  url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/X.jpg/960px-X.jpg',
  width: 1200,
  height: 1600,
  author: 'Example Photographer',
  licence: 'CC BY-SA 4.0',
  licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
};

const player = (photo: PhotoCredit | null): Player => ({
  id: 'pedri',
  name: 'Pedri',
  fullName: 'Pedri',
  birth: null,
  position: 'MF',
  nationality: 'Spain',
  club: 'Barcelona',
  photo,
  wikiTitle: 'Pedri',
});

function result(playerId: string, memberNo: number, playerName: string): QuestionResult {
  return {
    question: {
      playerId,
      playerName,
      memberNo,
      age: null,
      position: 'MF',
      affiliation: '—',
      parts: [],
    },
    parts: [],
    correct: true,
  };
}

describe('photoFor', () => {
  it('returns the player’s photo', () => {
    expect(photoFor(player(credit))).toEqual(credit);
  });

  it('returns nothing for a player without a photo, or no player at all', () => {
    expect(photoFor(player(null))).toBeNull();
    expect(photoFor(undefined)).toBeNull();
  });
});

describe('photoCreditRows', () => {
  it('lists only the questions that showed a photo, in round order', () => {
    const rows = photoCreditRows(
      [result('a', 7, 'Ferran Torres'), result('b', 20, 'Pedri'), result('c', 16, 'Rodri')],
      (id) => (id === 'b' || id === 'c' ? credit : null),
    );
    expect(rows).toEqual([
      { playerId: 'b', memberNo: 20, playerName: 'Pedri', credit },
      { playerId: 'c', memberNo: 16, playerName: 'Rodri', credit },
    ]);
  });
});

describe('creditParts', () => {
  it('credits the author, linking the Commons page, and the licence, linking its deed', () => {
    expect(creditParts(credit, en)).toEqual({
      author: {
        text: 'Example Photographer',
        url: 'https://commons.wikimedia.org/wiki/File:X.jpg',
      },
      licence: { text: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0' },
      change: 'cropped',
    });
  });

  // No name could be read, or public domain has no deed: the Commons page
  // names both.
  it('falls back to Wikimedia Commons and the page', () => {
    const parts = creditParts({ ...credit, author: null, licenceUrl: null }, en);
    expect(parts.author.text).toBe('Wikimedia Commons');
    expect(parts.licence.url).toBe('https://commons.wikimedia.org/wiki/File:X.jpg');
  });
});

describe('roundPhotoUrls', () => {
  const withPhoto = (id: string, url: string): Player => ({
    ...player(credit),
    id,
    photo: { ...credit, url },
  });

  it("lists each question's photo once, in question order, skipping players without one", () => {
    const players = new Map<string, Player>([
      ['a', withPhoto('a', 'https://upload.wikimedia.org/a.jpg')],
      ['b', player(null)],
      ['c', withPhoto('c', 'https://upload.wikimedia.org/c.jpg')],
    ]);
    expect(
      roundPhotoUrls(
        [
          { playerId: 'c' },
          { playerId: 'b' },
          { playerId: 'a' },
          { playerId: 'c' },
          { playerId: 'x' },
        ],
        (id) => players.get(id),
      ),
    ).toEqual(['https://upload.wikimedia.org/c.jpg', 'https://upload.wikimedia.org/a.jpg']);
  });

  // An exam fetches every player's photo as it starts (useRoundPhotoPrefetch, checked
  // on a device), so its Results ask Wikimedia for nothing that depends on the answers.
  // This pins the URL the two share: Results' credit rows use the fetched one.
  it("fetches the same URL an exam's Results credit, whichever players were missed", () => {
    const players = new Map<string, Player>([
      ['a', withPhoto('a', 'https://upload.wikimedia.org/a.jpg')],
      ['b', player(null)],
      ['c', withPhoto('c', 'https://upload.wikimedia.org/c.jpg')],
    ]);
    const exam = [result('a', 7, 'A'), result('b', 8, 'B'), result('c', 9, 'C')];
    const fetched = roundPhotoUrls(
      exam.map((r) => r.question),
      (id) => players.get(id),
    );
    for (const missed of [exam, exam.slice(0, 1), exam.slice(1), []]) {
      const shown = photoCreditRows(missed, (id) => photoFor(players.get(id)));
      for (const row of shown) expect(fetched).toContain(row.credit.url);
    }
  });
});
