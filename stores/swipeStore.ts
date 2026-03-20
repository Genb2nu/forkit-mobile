// ============================================================
// ForkIt  Swipe Store (Zustand + AsyncStorage persist)
// ============================================================
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SavedChip {
  id: string;
  emoji: string;
  country_code: string;
  title: string;
}

interface SwipeState {
  seenIds: string[];
  savedIds: string[];
  savedChips: SavedChip[];
  addSeen: (id: string) => void;
  addSaved: (id: string) => void;
  addSavedChip: (chip: SavedChip) => void;
  removeSaved: (id: string) => void;
  reset: () => void;
}

export const useSwipeStore = create<SwipeState>()(
  persist(
    (set) => ({
      seenIds: [],
      savedIds: [],
      savedChips: [],
      addSeen: (id) =>
        set((s) => ({
          seenIds: s.seenIds.includes(id) ? s.seenIds : [...s.seenIds, id],
        })),
      addSaved: (id) =>
        set((s) => ({
          savedIds: s.savedIds.includes(id) ? s.savedIds : [...s.savedIds, id],
        })),
      addSavedChip: (chip) =>
        set((s) => ({
          savedChips: s.savedChips.some((c) => c.id === chip.id)
            ? s.savedChips
            : [...s.savedChips, chip],
        })),
      removeSaved: (id) =>
        set((s) => ({
          savedIds: s.savedIds.filter((i) => i !== id),
          savedChips: s.savedChips.filter((c) => c.id !== id),
        })),
      reset: () => set({ seenIds: [], savedIds: [], savedChips: [] }),
    }),
    {
      name: 'forkit-swipe-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);