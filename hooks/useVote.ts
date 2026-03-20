// ============================================================
// ForkIt  useVote hook (optimistic toggle + AuthPromptSheet)
// ============================================================
import { useState, useCallback } from 'react';
import * as Haptics from '@/lib/haptics';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { useAuthPromptStore } from '@/stores/authPromptStore';

export function useVote(recipeId: string, initialVoted = false, initialCount = 0) {
  const session = useAuthStore((s) => s.session);
  const showAuthPrompt = useAuthPromptStore((s) => s.show);
  const [voted, setVoted] = useState(initialVoted);
  const [count, setCount] = useState(initialCount);

  const toggle = useCallback(async () => {
    if (!session) {
      showAuthPrompt('vote');
      return;
    }

    // Optimistic update
    const wasVoted = voted;
    const prevCount = count;
    setVoted(!wasVoted);
    setCount(wasVoted ? prevCount - 1 : prevCount + 1);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);

    try {
      const res = await apiFetch('/api/votes', {
        method: 'POST',
        body: JSON.stringify({ recipeId }),
      });
      if (!res.ok) throw new Error('vote failed');
      const data = await res.json();
      setVoted(data.voted);
      setCount(data.totalVotes ?? (wasVoted ? prevCount - 1 : prevCount + 1));
    } catch {
      // Revert on error
      setVoted(wasVoted);
      setCount(prevCount);
    }
  }, [session, voted, count, recipeId, showAuthPrompt]);

  return { voted, count, toggle };
}