// Usage statistics (#221) that both question screens send. Not pure: it reads
// the session and sends through `lib/telemetry.ts`.
import { leftRound } from '@/lib/roundStats';
import { getSquad } from '@/lib/squads';
import { track } from '@/lib/telemetry';
import { roundSeconds } from '@/lib/telemetryEvents';
import { useSession } from '@/stores/session';

/** A round still in progress, about to be thrown away. */
export function trackLeftRound(): void {
  const left = leftRound(useSession.getState());
  const squad = left ? getSquad(left.squad) : undefined;
  if (!left || !squad) return;
  track('round.left', {
    squad: left.squad,
    kind: squad.kind,
    level: left.level,
    question: left.question,
    score: left.score,
    seconds: roundSeconds(left.activeMs, left.level),
    ...(left.level === 'exam' ? { total: left.total } : {}),
  });
}
