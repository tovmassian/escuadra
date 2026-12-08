import { useSession } from '@/stores/session';
import { router } from 'expo-router';
import { useMemo } from 'react';

/**
 * Where both Results screens lead, whatever the round: back to the team picker
 * with the round cleared (the X, or a flawless last round's main button), and
 * Study pushed over Results, which stays underneath to come back to.
 */
export function useResultsNavigation(squadId: string): {
  chooseDifferentTeam: () => void;
  studySquad: () => void;
} {
  return useMemo(
    () => ({
      chooseDifferentTeam: () => {
        useSession.getState().reset();
        router.dismissTo('/team-picker');
      },
      studySquad: () => {
        router.push({ pathname: '/team/[squadId]/study', params: { squadId, from: 'results' } });
      },
    }),
    [squadId],
  );
}
