// ============================================================
// ForkIt  useFollow hook (optimistic toggle + AuthPromptSheet)
// ============================================================
import { useState, useCallback } from 'react';
import * as Haptics from '@/lib/haptics';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { useAuthPromptStore } from '@/stores/authPromptStore';

export function useFollow(username: string, initialFollowing = false) {
  const session = useAuthStore((s) => s.session);
  const showAuthPrompt = useAuthPromptStore((s) => s.show);
  const [following, setFollowing] = useState(initialFollowing);

  const toggle = useCallback(async () => {
    if (!session) {
      showAuthPrompt('follow');
      return;
    }

    const wasFollowing = following;
    setFollowing(!wasFollowing);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      const res = await apiFetch(`/api/follows/${username}`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error('follow failed');
      const data = await res.json();
      setFollowing(data.following);
    } catch {
      setFollowing(wasFollowing);
    }
  }, [session, following, username, showAuthPrompt]);

  return { following, toggle };
}