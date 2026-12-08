import { askForReview } from '@/lib/storeReview';
import { resultsTimeline } from '@/theme/tokens';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

/**
 * After an a la escuadra round, a level's or an exam's, perhaps asks for a
 * store rating (#57), `reviewPromptAfter` once the celebration is over. Nothing
 * here sets state, so the screen never waits on it or re-renders for it. The
 * wait is called off if the screen is left or covered (Study is pushed over it)
 * or while `covered`: a sheet or the How to play tips. Coming back, or the cover
 * going, starts it again. lib/storeReview.ts also never asks while the app is in
 * the background.
 */
export function useReviewPrompt({
  flawless,
  earlierRounds,
  celebrated,
  covered,
}: {
  flawless: boolean;
  earlierRounds: boolean;
  celebrated: boolean;
  covered: boolean;
}): void {
  useFocusEffect(
    useCallback(() => {
      if (!flawless || !celebrated || covered) return;
      let shown = true;
      const timer = setTimeout(
        () => askForReview({ flawless, earlierRounds }, () => shown),
        resultsTimeline.reviewPromptAfter,
      );
      return () => {
        shown = false;
        clearTimeout(timer);
      };
    }, [flawless, earlierRounds, celebrated, covered]),
  );
}
