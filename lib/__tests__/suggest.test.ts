import { describe, expect, it } from 'vitest';
import { fold, queryLength, suggest } from '@/lib/suggest';

const names = [
  'Vinícius Júnior',
  'Kylian Mbappé',
  'Martin Ødegaard',
  'Jude Bellingham',
  "N'Golo Kanté",
  'Jean-Philippe Mateta',
  'Dani Olmo',
  'Odegaard Junior',
];
const same = (s: string) => s;

describe('fold', () => {
  it('strips accents and lower-cases', () => {
    expect(fold('Vinícius Júnior')).toBe('vinicius junior');
    expect(fold('MBAPPÉ')).toBe('mbappe');
  });

  it('maps the letters that do not decompose', () => {
    expect(fold('Ødegaard')).toBe('odegaard');
    expect(fold('Æ œ ß ł đ ð þ ı')).toBe('ae oe ss l d d th i');
  });

  it('treats spaces, hyphens, apostrophes and dots as one word break', () => {
    expect(fold("N'Golo  Kanté")).toBe('n golo kante');
    expect(fold('Jean-Philippe')).toBe('jean philippe');
    expect(fold('1. FC Nürnberg')).toBe('1 fc nurnberg');
    expect(fold('N’Golo')).toBe('n golo');
  });

  it('folds a Turkish dotted capital I to i', () => {
    expect(fold('İstanbul')).toBe('istanbul');
  });

  it('breaks words at every character that is not a letter or digit', () => {
    expect(fold('Bodø/Glimt')).toBe('bodo glimt');
    expect(fold('Al Merreikh FC (South Sudan)')).toBe('al merreikh fc south sudan');
    expect(fold('Brighton & Hove Albion')).toBe('brighton hove albion');
    expect(fold('The Cong–Viettel')).toBe('the cong viettel');
    expect(fold('Jean‐Ricner Bellegarde')).toBe('jean ricner bellegarde');
    expect(fold('1. FC Nürnberg')).toBe('1 fc nurnberg');
  });
});

describe('queryLength', () => {
  it('counts folded letters, not separators', () => {
    expect(queryLength(' m- ')).toBe(1);
    expect(queryLength('Ø d')).toBe(2);
  });
});

describe('suggest', () => {
  it('finds nothing under 2 letters', () => {
    expect(suggest('', names, same)).toEqual([]);
    expect(suggest('m', names, same)).toEqual([]);
    expect(suggest('m ', names, same)).toEqual([]);
  });

  it('matches from the start of any word', () => {
    expect(suggest('mbap', names, same)).toEqual(['Kylian Mbappé']);
    expect(suggest('golo', names, same)).toEqual(["N'Golo Kanté"]);
    expect(suggest('philippe', names, same)).toEqual(['Jean-Philippe Mateta']);
  });

  it('never matches inside a word', () => {
    expect(suggest('appe', names, same)).toEqual([]);
  });

  it('matches a query of several words', () => {
    expect(suggest('vinicius j', names, same)).toEqual(['Vinícius Júnior']);
    expect(suggest('martin ode', names, same)).toEqual(['Martin Ødegaard']);
  });

  it('ranks first-word matches first, each group in the options order', () => {
    expect(suggest('ode', names, same)).toEqual(['Odegaard Junior', 'Martin Ødegaard']);
    expect(suggest('ju', names, same)).toEqual([
      'Jude Bellingham',
      'Vinícius Júnior',
      'Odegaard Junior',
    ]);
  });

  it('stops at the limit', () => {
    const many = [
      'Real Madrid',
      'Rennes',
      'Real Betis',
      'Real Sociedad',
      'Red Star Belgrade',
      'Reading',
      'New York Red Bulls',
    ];
    expect(suggest('re', many, same)).toEqual([
      'Real Madrid',
      'Rennes',
      'Real Betis',
      'Real Sociedad',
      'Red Star Belgrade',
    ]);
    expect(suggest('re', many, same, 2)).toEqual(['Real Madrid', 'Rennes']);
  });

  it('reads each option through labelOf', () => {
    const options = [
      { id: 1, label: 'Pedri' },
      { id: 2, label: 'Pedro Porro' },
    ];
    expect(suggest('ped', options, (o) => o.label).map((o) => o.id)).toEqual([1, 2]);
  });

  it('finds a club whose later word follows a slash, an ampersand or brackets', () => {
    const clubs = [
      'Rosenborg',
      'Bodø/Glimt',
      'Molde',
      'Al Merreikh FC (South Sudan)',
      'Brighton & Hove Albion',
    ];
    expect(suggest('glimt', clubs, same)).toEqual(['Bodø/Glimt']);
    expect(suggest('south', clubs, same)).toEqual(['Al Merreikh FC (South Sudan)']);
    expect(suggest('brighton & h', clubs, same)).toEqual(['Brighton & Hove Albion']);
  });

  it('trims the later-word group when first-word and later-word matches exceed the limit', () => {
    const clubs = [
      'Al Ahly',
      'Club Al Wahda',
      'Al Hilal',
      'Club Al Ittihad',
      'Al Nassr',
      'Club Al Ain',
    ];
    expect(suggest('al', clubs, same)).toEqual([
      'Al Ahly',
      'Al Hilal',
      'Al Nassr',
      'Club Al Wahda',
      'Club Al Ittihad',
    ]);
  });

  it('fills the rest with later-word matches when the first-word group is partial', () => {
    const clubs = ['Al Ahly', 'Club Al Wahda', 'Club Al Ittihad', 'Club Al Ain'];
    expect(suggest('al', clubs, same, 3)).toEqual(['Al Ahly', 'Club Al Wahda', 'Club Al Ittihad']);
  });
});
