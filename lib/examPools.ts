// The exam's answer pools (spec 2026-12-07 §1 and §10 proposals 4–5): every club
// and every nationality in the bundled data, since the exam offers every answer
// and the field narrows them. Pure, so the ranking is tested.
import { compareIn } from '@/lib/collate';
import type { Player } from '@/types/squad';

/** Values the data holds as a club that are not one (scanned 2026-12-07). Left
 *  out of the pool; a nation player with one is asked no club, as a free agent
 *  is. `examPools.test.ts` fails when the data gains another. */
export const NOT_CLUBS: ReadonlySet<string> = new Set(['Retired', 'Unknown']);

export function isClub(club: string | null): club is string {
  return club !== null && !NOT_CLUBS.has(club);
}

export interface ExamPools {
  /** Most players first, then A–Z, so "re" offers Real Madrid before Reading. */
  clubs: string[];
  /** A–Z in English; the list re-orders them by the app's language (Task 13). */
  nationalities: string[];
}

export function examPools(players: readonly Player[]): ExamPools {
  const counts = new Map<string, number>();
  const nationalities = new Set<string>();
  for (const p of players) {
    nationalities.add(p.nationality);
    if (isClub(p.club)) counts.set(p.club, (counts.get(p.club) ?? 0) + 1);
  }
  const byName = compareIn('en');
  const clubs = [...counts.keys()].sort(
    (a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || byName(a, b),
  );
  return { clubs, nationalities: [...nationalities].sort(byName) };
}
