import { roundPhotoUrls } from '@/lib/photos';
import { getPlayer } from '@/lib/squads';
import { Image } from 'expo-image';
import { useEffect } from 'react';

/**
 * Fetches a round's photos, a level's or an exam's, as it starts (spec §9). No question
 * waits on its photo, and which photos Wikimedia is asked for never depends on the
 * answers: an exam's Results show the players missed (every player on a flawless exam)
 * from this cache, as About's privacy text says. `active` is false while the session
 * holds another team's round. The result is ignored: it is false as soon as one photo
 * fails, and a failure only means the team colours show a moment longer.
 */
export function useRoundPhotoPrefetch(
  questions: readonly { playerId: string }[],
  active: boolean,
): void {
  useEffect(() => {
    if (!active || questions.length === 0) return;
    const urls = roundPhotoUrls(questions, getPlayer);
    if (urls.length > 0) Image.prefetch(urls, { cachePolicy: 'disk' }).catch(() => {});
    // Once per round: a new round brings new questions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions]);
}
