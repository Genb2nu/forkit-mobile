// ============================================================
// ForkIt  useSave hook (optimistic toggle + AuthPromptSheet)
// ============================================================
import { useState, useCallback } from 'react';
import * as Haptics from '@/lib/haptics';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { useAuthPromptStore } from '@/stores/authPromptStore';
import { useSwipeStore } from '@/stores/swipeStore';

export function useSave(recipeId: string, initialSaved = false) {
  const session = useAuthStore((s) => s.session);
  const showAuthPrompt = useAuthPromptStore((s) => s.show);
  const { savedIds, addSaved, removeSaved } = useSwipeStore();
  const [saved, setSaved] = useState(initialSaved);

  const isSaved = session ? saved : savedIds.includes(recipeId);

  const toggle = useCallback(async () => {
    if (!session) {
      if (isSaved) {
        removeSaved(recipeId);
      } else {
        addSaved(recipeId);
      }
      showAuthPrompt('save');
      return;
    }

    // Optimistic update
    const wasSaved = saved;
    setSaved(!wasSaved);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      const res = await apiFetch('/api/saves', {
        method: 'POST',
        body: JSON.stringify({ recipeId }),
      });
      if (!res.ok) throw new Error('save failed');
      const data = await res.json();
      setSaved(data.saved);
    } catch {
      setSaved(wasSaved);
    }
  }, [session, saved, isSaved, recipeId, addSaved, removeSaved, showAuthPrompt]);

  return { isSaved, toggle };
}