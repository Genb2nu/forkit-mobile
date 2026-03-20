// ============================================================
// ForkIt  useSwipeDeck hook
// TanStack Query v5 batch fetch + deck state management
// ============================================================
import { useState, useRef, useCallback, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useSwipeStore } from '@/stores/swipeStore';
import { useAuthStore } from '@/stores/authStore';
import { useAuthPromptStore } from '@/stores/authPromptStore';
import type { Recipe, FeedResponse } from '@/types';

export interface UseSwipeDeckReturn {
  cards: Recipe[];
  isLoading: boolean;
  isFetchingMore: boolean;
  isEmpty: boolean;
  onSwipeRight: (recipe: Recipe) => void;
  onSwipeLeft: (recipe: Recipe) => void;
  reset: () => void;
}

async function fetchFeed(seenIds: string[]): Promise<FeedResponse> {
  const exclude = seenIds.slice(-60).join(',');
  const url = `/api/recipes/feed?limit=20${exclude ? '&exclude=' + exclude : ''}`;
  const res = await apiFetch(url);
  if (!res.ok) throw new Error('Failed to fetch feed');
  return res.json();
}

export function useSwipeDeck(): UseSwipeDeckReturn {
  const [cards, setCards] = useState<Recipe[]>([]);
  const [batchKey, setBatchKey] = useState(0);
  const [allFetched, setAllFetched] = useState(false);
  const guestSaveCountRef = useRef(0);
  const seenIdsRef = useRef<string[]>([]);

  const queryClient = useQueryClient();
  const { seenIds, addSeen, addSaved, addSavedChip } = useSwipeStore();
  const { session } = useAuthStore();
  const showAuthPrompt = useAuthPromptStore((s) => s.show);

  // Keep ref in sync so queryFn always gets fresh seenIds
  useEffect(() => {
    seenIdsRef.current = seenIds;
  }, [seenIds]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['feed', batchKey],
    queryFn: () => fetchFeed(seenIdsRef.current),
    staleTime: Infinity,
    gcTime: 5 * 60 * 1000,
  });

  // Merge new batch into deck
  useEffect(() => {
    if (!data) return;
    if (data.recipes && data.recipes.length > 0) {
      setCards((prev) => {
        const existingIds = new Set(prev.map((r) => r.id));
        const fresh = data.recipes.filter((r: Recipe) => !existingIds.has(r.id));
        return [...prev, ...fresh];
      });
    } else if (data.recipes && data.recipes.length === 0) {
      setAllFetched(true);
    }
  }, [data]);

  // Prefetch when deck is running low
  useEffect(() => {
    if (cards.length < 5 && !isFetching && !allFetched && batchKey > 0) {
      setBatchKey((k) => k + 1);
    }
  }, [cards.length, isFetching, allFetched, batchKey]);

  // Initial load
  useEffect(() => {
    if (cards.length === 0 && !isFetching && batchKey === 0) {
      setBatchKey(1);
    }
  }, []);

  const onSwipeRight = useCallback(
    (recipe: Recipe) => {
      addSeen(recipe.id);
      addSaved(recipe.id);
      addSavedChip({
        id: recipe.id,
        emoji: recipe.emoji ?? '🍽️',
        country_code: recipe.country_code ?? '',
        title: recipe.title,
      });
      setCards((prev) => prev.slice(1));

      if (session) {
        // Fire-and-forget API sync
        apiFetch('/api/votes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recipeId: recipe.id }),
        }).catch(() => {});
        apiFetch('/api/saves', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recipeId: recipe.id }),
        }).catch(() => {});
      } else {
        guestSaveCountRef.current += 1;
        if (guestSaveCountRef.current === 5) {
          showAuthPrompt('sync');
        }
      }
    },
    [addSeen, addSaved, addSavedChip, session, showAuthPrompt]
  );

  const onSwipeLeft = useCallback(
    (recipe: Recipe) => {
      addSeen(recipe.id);
      setCards((prev) => prev.slice(1));
    },
    [addSeen]
  );

  const reset = useCallback(() => {
    useSwipeStore.getState().reset();
    setCards([]);
    setAllFetched(false);
    guestSaveCountRef.current = 0;
    seenIdsRef.current = [];
    queryClient.removeQueries({ queryKey: ['feed'] });
    setBatchKey((k) => k + 1);
  }, [queryClient]);

  const isEmpty =
    allFetched && cards.length === 0 && !isLoading && !isFetching;

  return {
    cards,
    isLoading: isLoading && cards.length === 0,
    isFetchingMore: isFetching && cards.length > 0,
    isEmpty,
    onSwipeRight,
    onSwipeLeft,
    reset,
  };
}