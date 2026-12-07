// The human's half of a conflict: the record edits that hand an answer back,
// one per command — `rename`, `retitle`, `fork` and `birth`. `possible-rename`
// and `name-variant` both mean "the source now spells this player
// differently" — squadctl refuses to guess which spelling wins, and
// `renamePlayer` is how the answer comes back in. `setBirth` does the same
// for `enrich`'s `birth-mismatch` and `implausible-birth`.
//
// Renaming the stored record rather than accepting the new one is deliberate:
// the existing id is referenced by every squad file that carries this player,
// and §9 never rewrites an id.
import type { Player } from '../../../../types/squad.ts';
import { isCalendarDate } from './dates.ts';
import { playerId } from './reconcile.ts';

export interface RenameResult {
  players: Player[];
  before: string;
  after: string;
  /** True when `fullName` tracked `name` exactly and moved with it. A
   *  divergent fullName is real data and is left alone. */
  fullNameFollowed: boolean;
}

export function renamePlayer(
  players: readonly Player[],
  id: string,
  name: string,
): RenameResult | null {
  const target = players.find((p) => p.id === id);
  if (target === undefined) return null;

  const fullNameFollowed = target.fullName === target.name;
  const renamed: Player = {
    ...target,
    name,
    fullName: fullNameFollowed ? name : target.fullName,
  };

  return {
    players: players.map((p) => (p.id === id ? renamed : p)),
    before: target.name,
    after: name,
    fullNameFollowed,
  };
}

export interface RetitleResult {
  players: Player[];
  /** Null when the record carried no title yet. */
  before: string | null;
  after: string;
}

/** Points a record at a different Wikipedia article title. One of the three
 *  answers to a `title-mismatch`: the person is the same and their article
 *  moved. Never touches `name` — that is `rename` — and never touches the id,
 *  which every squad file referencing this player depends on. */
export function retitlePlayer(
  players: readonly Player[],
  id: string,
  title: string,
): RetitleResult | null {
  const target = players.find((p) => p.id === id);
  if (target === undefined) return null;
  return {
    players: players.map((p) => (p.id === id ? { ...p, wikiTitle: title } : p)),
    before: target.wikiTitle,
    after: title,
  };
}

export interface ForkResult {
  players: Player[];
  created: Player;
}

/** The "two different people" answer to a `title-mismatch`: writes a second
 *  record for the person the source is actually describing.
 *
 *  `fullName`, `birth`, `club` and `nationality` are deliberately NOT copied.
 *  A birth date and a full name belong to the original person, and a wrong one
 *  on a duplicate record is exactly the damage the `possible-rename` hold
 *  exists to prevent — `fullName` especially, because no later `apply` ever
 *  rewrites it (the merge owns position/club/nationality/birth and nothing
 *  else) and `rename` leaves a divergent one alone as real data, so a borrowed
 *  full name is permanent. It falls back to the display name, which is what a
 *  freshly created record gets when the row carries no fuller name. Club and
 *  nationality are filled by the next `apply` from the row, under the
 *  field-ownership rules. `position` is copied only because `Player.position`
 *  admits no null, and the next apply of either kind overwrites it from the row
 *  (an empty `nationality` marks the record as never applied). */
export function forkPlayer(
  players: readonly Player[],
  id: string,
  title: string,
): ForkResult | null {
  const target = players.find((p) => p.id === id);
  if (target === undefined) return null;
  const created: Player = {
    id: playerId(target.name, new Set(players.map((p) => p.id))),
    name: target.name,
    fullName: target.name,
    birth: null,
    position: target.position,
    nationality: '',
    club: null,
    photo: null,
    wikiTitle: title,
  };
  return { players: [...players, created], created };
}

export interface SetBirthResult {
  players: Player[];
  before: string | null;
  after: string;
}

/** The "Wikidata is right" answer to a `birth-mismatch` from `enrich`: the
 *  stored date was wrong. Refuses anything but a real `YYYY-MM-DD` date, so
 *  no impossible date (1998-02-29) is ever typed back in. */
export function setBirth(
  players: readonly Player[],
  id: string,
  date: string,
): SetBirthResult | { invalid: string } | null {
  const target = players.find((p) => p.id === id);
  if (target === undefined) return null;
  if (!isCalendarDate(date)) return { invalid: date };
  return {
    players: players.map((p) => (p.id === id ? { ...p, birth: date } : p)),
    before: target.birth,
    after: date,
  };
}
