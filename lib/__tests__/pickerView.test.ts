import type { League, SquadManifestEntry } from '@/types/squad';
import { describe, expect, it } from 'vitest';
import { squadDisplayName } from '@/i18n/displayNames';
import { en } from '@/i18n/en';
import type { BestScore } from '@/lib/bestScore';
import { SUPPORTED_LANGUAGES } from '@/i18n/resolveLanguage';
import { listSquads } from '@/lib/squads';
import {
  confederationFilters,
  confederationLabel,
  confederationSpoken,
  initialOf,
  kindCounts,
  leagueFilters,
  leagueLabel,
  letterAt,
  nationSections,
  nationsCaption,
  scoreBlock,
  scoreSpoken,
  squadConfederation,
  teamProgress,
  visibleSquads,
  type SquadNames,
} from '../pickerView';

const NOW = '2026-10-21';
const OLD = '2026-08-14';

/** Best scores set on the squad as of `date`: `NOW`, the current squad, unless told. */
function current(scores: Record<string, number>, date = NOW): Record<string, BestScore> {
  return Object.fromEntries(
    Object.entries(scores).map(([key, score]) => [key, { score, squadUpdated: date }]),
  );
}

describe('teamProgress', () => {
  it('returns null for a team that has never been played', () => {
    expect(teamProgress('bar', current({}), NOW)).toBeNull();
  });

  it('reports the only played level', () => {
    expect(teamProgress('bar', current({ 'bar:1': 7 }), NOW)).toEqual({
      level: 1,
      correct: 7,
      total: 10,
      cleared: false,
      outdated: false,
    });
  });

  it('reports the highest level played, not the highest score', () => {
    // Level 3 is the meaningful progress marker even though level 1 scored higher.
    const progress = teamProgress('bar', current({ 'bar:1': 10, 'bar:3': 4 }), NOW);
    expect(progress?.level).toBe(3);
    expect(progress?.correct).toBe(4);
  });

  it('marks a team cleared once a level is passed at 8/10', () => {
    expect(teamProgress('bar', current({ 'bar:1': 8 }), NOW)?.cleared).toBe(true);
  });

  it('does not mark a team cleared below the pass ratio', () => {
    expect(teamProgress('bar', current({ 'bar:1': 7 }), NOW)?.cleared).toBe(false);
  });

  it('marks cleared from any level, not only the highest played', () => {
    // Passed L1, then started L2 and did badly — the team is still cleared.
    expect(teamProgress('bar', current({ 'bar:1': 9, 'bar:2': 2 }), NOW)?.cleared).toBe(true);
  });

  // Exam mode (2.1.0) is the step above level 3, so it is the progress shown once
  // played: a team played only in exams no longer reads as never played.
  it('reports an exam-only team by its exam best, out of the players asked', () => {
    const scores = { 'bar:exam': { score: 20, squadUpdated: NOW, ms: 300_000, total: 23 } };
    expect(teamProgress('bar', scores, NOW)).toEqual({
      level: 'exam',
      correct: 20,
      total: 23,
      cleared: false,
      outdated: false,
    });
  });

  it('reports the exam over any level, and keeps cleared from the levels', () => {
    const scores = {
      ...current({ 'bar:1': 9, 'bar:3': 4 }),
      'bar:exam': { score: 5, squadUpdated: OLD, ms: 400_000, total: 23 },
    };
    expect(teamProgress('bar', scores, NOW)).toEqual({
      level: 'exam',
      correct: 5,
      total: 23,
      cleared: true,
      outdated: true,
    });
  });

  it('marks the shown score outdated when it was set before the squad was updated', () => {
    expect(teamProgress('bar', current({ 'bar:3': 6 }, OLD), NOW)?.outdated).toBe(true);
  });

  it("goes by the highest level's score alone for outdated", () => {
    const scores = { ...current({ 'bar:1': 9 }, OLD), ...current({ 'bar:2': 4 }) };
    expect(teamProgress('bar', scores, NOW)?.outdated).toBe(false);
  });

  it('still counts an outdated pass as cleared', () => {
    expect(teamProgress('bar', current({ 'bar:1': 9 }, OLD), NOW)?.cleared).toBe(true);
  });

  it('does not leak progress between squads', () => {
    expect(teamProgress('rma', current({ 'bar:1': 9 }), NOW)).toBeNull();
  });

  it('treats a legitimate zero score as played', () => {
    expect(teamProgress('bar', current({ 'bar:1': 0 }), NOW)).toEqual({
      level: 1,
      correct: 0,
      total: 10,
      cleared: false,
      outdated: false,
    });
  });
});

describe('leagueLabel', () => {
  it('names leagues as they are, and the clear pill from the catalog', () => {
    expect(leagueLabel('ALL', en)).toBe('All');
    expect(leagueLabel('la-liga', en)).toBe('La Liga');
  });
});

// Only the fields the two filters actually read; the picker's other manifest
// fields (colours, marker, season) are irrelevant here.
function entry(id: string, kind: 'club' | 'nation', league?: League): SquadManifestEntry {
  return { id, kind, name: id, league } as SquadManifestEntry;
}

const MANIFEST: SquadManifestEntry[] = [
  entry('ars', 'club', 'premier-league'),
  entry('bar', 'club', 'la-liga'),
  entry('rma', 'club', 'la-liga'),
  entry('juv', 'club', 'serie-a'),
  entry('arg', 'nation'),
  entry('bra', 'nation'),
];

describe('leagueFilters', () => {
  it('leads with ALL', () => {
    expect(leagueFilters(MANIFEST)[0]).toBe('ALL');
  });

  it('offers only leagues that actually have a club', () => {
    // No Bundesliga, Ligue 1 or UCL squad in the manifest, so no dead pill
    // that would filter the list down to nothing.
    expect(leagueFilters(MANIFEST)).toEqual(['ALL', 'la-liga', 'serie-a', 'premier-league']);
  });

  it('orders leagues canonically, not by first appearance', () => {
    const reversed = [...MANIFEST].reverse();
    expect(leagueFilters(reversed)).toEqual(['ALL', 'la-liga', 'serie-a', 'premier-league']);
  });

  it('ignores nations, which carry no league', () => {
    expect(leagueFilters([entry('arg', 'nation'), entry('bra', 'nation')])).toEqual(['ALL']);
  });
});

// The English name of each fixture entry is its id (see `entry`). These tables
// stand in for a language the app does not ship yet.
const ID_NAMES: SquadNames = { nameOf: (s) => s.id, locale: 'en' };

describe('visibleSquads', () => {
  const show = (
    kind: 'club' | 'nation',
    league: Parameters<typeof visibleSquads>[2],
    query = '',
    names: SquadNames = ID_NAMES,
    squads: SquadManifestEntry[] = MANIFEST,
  ) => visibleSquads(squads, kind, league, names, query).map((s) => s.id);

  it('shows every club under ALL, sorted by name', () => {
    expect(show('club', 'ALL')).toEqual(['ars', 'bar', 'juv', 'rma']);
  });

  it('narrows clubs to one league', () => {
    expect(show('club', 'la-liga')).toEqual(['bar', 'rma']);
  });

  it('never mixes nations into the clubs tab', () => {
    expect(show('club', 'ALL')).not.toContain('arg');
  });

  it('ignores the league on the nations tab', () => {
    // A stale league must not empty the nations list, since nation entries
    // carry no league at all.
    expect(show('nation', 'la-liga')).toEqual(['arg', 'bra']);
  });

  it('returns an empty list for a league with no clubs', () => {
    expect(show('club', 'bundesliga')).toEqual([]);
  });

  it('filters by a case-insensitive substring of the name', () => {
    expect(show('club', 'ALL', 'AR')).toEqual(['ars', 'bar']);
  });

  it('trims surrounding whitespace from the query', () => {
    expect(show('club', 'ALL', '  ar  ')).toEqual(['ars', 'bar']);
  });

  it('treats an empty query as no filter', () => {
    expect(show('club', 'ALL', '')).toEqual(['ars', 'bar', 'juv', 'rma']);
  });

  it('composes the query with the league filter', () => {
    expect(show('club', 'la-liga', 'ba')).toEqual(['bar']);
  });

  it('filters nations by name too', () => {
    expect(show('nation', 'ALL', 'ar')).toEqual(['arg']);
  });

  it('returns an empty list when nothing matches the query', () => {
    expect(show('club', 'ALL', 'zzz')).toEqual([]);
  });

  describe('with displayed names', () => {
    // Three nations as a Spanish-speaking player would see them. The English
    // name stays on the entry, as it does in data/index.json.
    const nations = [
      { ...entry('esp', 'nation'), name: 'Spain' },
      { ...entry('ger', 'nation'), name: 'Germany' },
      { ...entry('aus', 'nation'), name: 'Austria' },
    ] as SquadManifestEntry[];
    const spanish: Record<string, string> = {
      esp: 'España',
      ger: 'Alemania',
      aus: 'Austria',
    };
    const es: SquadNames = { nameOf: (s) => spanish[s.id] ?? s.name, locale: 'es' };

    it('sorts by the displayed name, not by the English one', () => {
      expect(show('nation', 'ALL', '', es, nations)).toEqual(['ger', 'aus', 'esp']);
      expect(show('nation', 'ALL', '', { ...es, nameOf: (s) => s.name }, nations)).toEqual([
        'aus',
        'ger',
        'esp',
      ]);
    });

    it('sorts an accented name among its unaccented neighbours', () => {
      const accented: Record<string, string> = { esp: 'Álava', ger: 'Zaragoza', aus: 'Barcelona' };
      const names: SquadNames = { nameOf: (s) => accented[s.id] ?? s.name, locale: 'es' };
      expect(show('nation', 'ALL', '', names, nations)).toEqual(['esp', 'aus', 'ger']);
    });

    it('finds the same team by "espana", "España" and "Spain"', () => {
      expect(show('nation', 'ALL', 'espana', es, nations)).toEqual(['esp']);
      expect(show('nation', 'ALL', 'España', es, nations)).toEqual(['esp']);
      expect(show('nation', 'ALL', 'Spain', es, nations)).toEqual(['esp']);
    });

    it('ignores accents and case in the typed query and in the name', () => {
      expect(show('nation', 'ALL', 'ESPAÑA', es, nations)).toEqual(['esp']);
      expect(show('nation', 'ALL', 'alemanía', es, nations)).toEqual(['ger']);
    });

    it('matches the English name even when another is displayed', () => {
      expect(show('nation', 'ALL', 'germ', es, nations)).toEqual(['ger']);
    });

    it('does not match a name that appears in neither', () => {
      expect(show('nation', 'ALL', 'francia', es, nations)).toEqual([]);
    });
  });
});

const namesIn = (language: (typeof SUPPORTED_LANGUAGES)[number]): SquadNames => ({
  nameOf: (s) => squadDisplayName(s, language),
  locale: language,
});

describe('initialOf', () => {
  it('folds accents and case, as search does', () => {
    expect(initialOf('Ägypten')).toBe('A');
    expect(initialOf('Égypte')).toBe('E');
    expect(initialOf('Österreich')).toBe('O');
    expect(initialOf('italia')).toBe('I');
  });
});

describe.each(SUPPORTED_LANGUAGES)('nationSections in %s', (language) => {
  const names = namesIn(language);
  const squads = listSquads();
  const sections = nationSections(squads, names);
  const nations = squads.filter((s) => s.kind === 'nation');

  it('lists every nation exactly once', () => {
    const ids = sections.flatMap((s) => s.squads.map((q) => q.id));
    expect(ids).toHaveLength(nations.length);
    expect(new Set(ids).size).toBe(nations.length);
  });

  it('opens each letter once, in alphabetical order', () => {
    const letters = sections.map((s) => s.letter);
    expect(new Set(letters).size).toBe(letters.length);
    expect([...letters].sort((a, b) => a.localeCompare(b, language))).toEqual(letters);
  });

  it("files each nation under its displayed name's first letter", () => {
    for (const section of sections) {
      for (const squad of section.squads) {
        expect(initialOf(names.nameOf(squad))).toBe(section.letter);
      }
    }
  });

  it('keeps the displayed order inside a letter', () => {
    for (const section of sections) {
      const shown = section.squads.map((q) => names.nameOf(q));
      expect([...shown].sort((a, b) => a.localeCompare(b, language))).toEqual(shown);
    }
  });
});

describe('nationSections with a search', () => {
  it('keeps only the matching nations, still grouped', () => {
    const sections = nationSections(listSquads(), namesIn('en'), 'spa');
    expect(sections.map((s) => s.letter)).toEqual(['S']);
    expect(sections[0]?.squads.map((q) => q.name)).toContain('Spain');
  });

  it('is empty when nothing matches', () => {
    expect(nationSections(listSquads(), namesIn('en'), 'zzzz')).toEqual([]);
  });
});

describe('letterAt', () => {
  const offsets = [
    { letter: 'A', y: 400 },
    { letter: 'B', y: 900 },
    { letter: 'C', y: 1300 },
  ];
  it('is the first letter above the first heading', () => {
    expect(letterAt(offsets, 0)).toBe('A');
  });
  it('is the last heading at or above the offset', () => {
    expect(letterAt(offsets, 900)).toBe('B');
    expect(letterAt(offsets, 1299)).toBe('B');
    expect(letterAt(offsets, 5000)).toBe('C');
  });
  it('is null with no headings', () => {
    expect(letterAt([], 100)).toBeNull();
  });
});

describe('kindCounts', () => {
  it('counts every squad of each kind with no search', () => {
    const squads = listSquads();
    const counts = kindCounts(squads, namesIn('en'));
    expect(counts.club + counts.nation).toBe(squads.length);
  });
  it('counts the matches on each tab with a search', () => {
    const counts = kindCounts(listSquads(), namesIn('en'), 'spain');
    expect(counts.nation).toBe(1);
  });
});

describe('scoreBlock', () => {
  it('waits while the store hydrates', () => {
    expect(scoreBlock(undefined)).toEqual({ kind: 'hydrating' });
  });
  it('is unplayed for a team with no score', () => {
    expect(scoreBlock(null)).toEqual({ kind: 'unplayed' });
  });
  it('shows the highest level and its best', () => {
    expect(scoreBlock({ level: 2, correct: 7, total: 10, cleared: true, outdated: false })).toEqual(
      {
        kind: 'played',
        level: 2,
        correct: 7,
        total: 10,
        flawless: false,
        outdated: false,
      },
    );
  });
  it('marks 10/10 as flawless', () => {
    expect(
      scoreBlock({ level: 3, correct: 10, total: 10, cleared: true, outdated: false }),
    ).toMatchObject({ flawless: true });
  });
  it('carries outdated through', () => {
    expect(
      scoreBlock({ level: 3, correct: 6, total: 10, cleared: false, outdated: true }),
    ).toMatchObject({ outdated: true });
  });
});

describe('scoreSpoken', () => {
  const played = { kind: 'played', level: 3, correct: 6, total: 10, flawless: false } as const;
  it('reads the level and best after the name', () => {
    expect(scoreSpoken('Armenia', { ...played, outdated: false }, en)).toBe(
      'Armenia, Level 3, best 6 of 10',
    );
  });
  it('adds outdated to an outdated best', () => {
    expect(scoreSpoken('Armenia', { ...played, outdated: true }, en)).toBe(
      'Armenia, Level 3, best 6 of 10, outdated',
    );
  });
  it('is the name alone for an unplayed team', () => {
    expect(scoreSpoken('Armenia', { kind: 'unplayed' }, en)).toBe('Armenia');
  });
  it('reads an exam best as Exam mode, current or outdated', () => {
    const exam = {
      kind: 'played',
      level: 'exam',
      correct: 20,
      total: 23,
      flawless: false,
    } as const;
    expect(scoreSpoken('Armenia', { ...exam, outdated: false }, en)).toBe(
      'Armenia, Exam mode, best 20 of 23',
    );
    expect(scoreSpoken('Armenia', { ...exam, outdated: true }, en)).toBe(
      'Armenia, Exam mode, best 20 of 23, outdated',
    );
  });
});

// Nations under their real English names, so the flag code, and with it the
// confederation, resolves.
function nation(id: string, name: string): SquadManifestEntry {
  return { id, kind: 'nation', name } as SquadManifestEntry;
}
const EN_NAMES: SquadNames = { nameOf: (s) => s.name, locale: 'en' };
const NATIONS: SquadManifestEntry[] = [
  nation('aut', 'Austria'),
  nation('aus', 'Australia'),
  nation('arg', 'Argentina'),
  nation('esp', 'Spain'),
  nation('jpn', 'Japan'),
];

describe('squadConfederation', () => {
  it("finds a nation's confederation through its flag code", () => {
    expect(squadConfederation(nation('aus', 'Australia'))).toBe('AFC');
    expect(squadConfederation(nation('aut', 'Austria'))).toBe('UEFA');
  });

  it('gives a club none', () => {
    expect(squadConfederation(entry('bar', 'club', 'la-liga'))).toBeNull();
  });
});

describe('confederationFilters', () => {
  it('leads with ALL, then the confederations that have a nation, in pill order', () => {
    expect(confederationFilters(NATIONS)).toEqual(['ALL', 'UEFA', 'CONMEBOL', 'AFC']);
  });

  it('offers every confederation for the real squads', () => {
    expect(confederationFilters(listSquads())).toEqual([
      'ALL',
      'UEFA',
      'CONMEBOL',
      'CONCACAF',
      'CAF',
      'AFC',
      'OFC',
    ]);
  });

  it('ignores clubs', () => {
    expect(confederationFilters([entry('bar', 'club', 'la-liga')])).toEqual(['ALL']);
  });
});

describe('confederation text', () => {
  it('shows the acronym, and the catalog word for ALL', () => {
    expect(confederationLabel('UEFA', en)).toBe('UEFA');
    expect(confederationLabel('ALL', en)).toBe('All');
  });

  it('speaks the acronym, then its region', () => {
    expect(confederationSpoken('UEFA', en)).toBe('UEFA, Europe');
    expect(confederationSpoken('OFC', en)).toBe('OFC, Oceania');
    expect(confederationSpoken('ALL', en)).toBe('All');
  });

  it('captions the list with the confederation, or with all nations', () => {
    expect(nationsCaption('UEFA', en)).toBe('UEFA · A–Z');
    expect(nationsCaption('ALL', en)).toBe('All nations · A–Z');
  });
});

describe('nationSections with a confederation', () => {
  const ids = (sections: ReturnType<typeof nationSections>) =>
    sections.flatMap((s) => s.squads.map((q) => q.id));

  it('shows every nation under ALL', () => {
    expect(ids(nationSections(NATIONS, EN_NAMES))).toEqual(['arg', 'aus', 'aut', 'jpn', 'esp']);
  });

  it('shows only the picked confederation', () => {
    expect(ids(nationSections(NATIONS, EN_NAMES, '', 'UEFA'))).toEqual(['aut', 'esp']);
    expect(ids(nationSections(NATIONS, EN_NAMES, '', 'AFC'))).toEqual(['aus', 'jpn']);
  });

  it('composes the confederation with the search', () => {
    expect(ids(nationSections(NATIONS, EN_NAMES, 'au'))).toEqual(['aus', 'aut']);
    expect(ids(nationSections(NATIONS, EN_NAMES, 'au', 'UEFA'))).toEqual(['aut']);
    expect(ids(nationSections(NATIONS, EN_NAMES, 'au', 'AFC'))).toEqual(['aus']);
    expect(ids(nationSections(NATIONS, EN_NAMES, 'au', 'CONMEBOL'))).toEqual([]);
  });

  it('keeps only the letters the confederation has', () => {
    expect(nationSections(NATIONS, EN_NAMES, '', 'UEFA').map((s) => s.letter)).toEqual(['A', 'S']);
  });

  it.each(['UEFA', 'CONMEBOL', 'CONCACAF', 'CAF', 'AFC', 'OFC'] as const)(
    'shows only %s among the real squads, in every language',
    (confederation) => {
      for (const language of SUPPORTED_LANGUAGES) {
        const names: SquadNames = {
          nameOf: (s) => squadDisplayName(s, language),
          locale: language,
        };
        const shown = nationSections(listSquads(), names, '', confederation).flatMap(
          (s) => s.squads,
        );
        expect(shown.length).toBeGreaterThan(0);
        expect(shown.every((s) => squadConfederation(s) === confederation)).toBe(true);
      }
    },
  );

  it('splits the real nations among the confederations without losing one', () => {
    const all = nationSections(listSquads(), EN_NAMES).flatMap((s) => s.squads).length;
    const split = (['UEFA', 'CONMEBOL', 'CONCACAF', 'CAF', 'AFC', 'OFC'] as const)
      .map((c) => nationSections(listSquads(), EN_NAMES, '', c).flatMap((s) => s.squads).length)
      .reduce((a, b) => a + b, 0);
    expect(split).toBe(all);
  });
});
