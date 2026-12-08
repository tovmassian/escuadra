import { describe, expect, it } from 'vitest';
import playersData from '@/data/players.json';
import { examPools, isClub, NOT_CLUBS } from '@/lib/examPools';
import type { Player } from '@/types/squad';

const player = (id: string, club: string | null, nationality: string): Player => ({
  id,
  name: id,
  fullName: id,
  birth: null,
  position: 'MF',
  nationality,
  club,
  photo: null,
  wikiTitle: null,
});

describe('examPools', () => {
  it('ranks clubs by their players, then A–Z, and leaves out what is not a club', () => {
    const pools = examPools([
      player('a', 'Rennes', 'France'),
      player('b', 'Real Madrid', 'Spain'),
      player('c', 'Real Madrid', 'Brazil'),
      player('d', 'Real Betis', 'Spain'),
      player('e', 'Retired', 'Spain'),
      player('f', null, 'Bhutan'),
      player('g', 'Unknown', 'Spain'),
    ]);
    expect(pools.clubs).toEqual(['Real Madrid', 'Real Betis', 'Rennes']);
    expect(pools.nationalities).toEqual(['Bhutan', 'Brazil', 'France', 'Spain']);
  });

  it('holds every club and nationality in the bundled data, once', () => {
    const players = playersData as Player[];
    const pools = examPools(players);
    expect(new Set(pools.clubs).size).toBe(pools.clubs.length);
    expect(pools.nationalities).toEqual(
      [...new Set(players.map((p) => p.nationality))].sort((a, b) => a.localeCompare(b, 'en')),
    );
    for (const p of players) if (isClub(p.club)) expect(pools.clubs).toContain(p.club);
  });

  it('knows every value in the data that is not a club', () => {
    const odd = /^(retired|unknown|free agent|unattached|without club|no club|none|n\/a|-|—)$/i;
    const found = new Set(
      (playersData as Player[])
        .map((p) => p.club)
        .filter((c): c is string => c !== null && odd.test(c)),
    );
    expect([...found].sort()).toEqual([...NOT_CLUBS].sort());
  });
});
