// ============================================================
// ForkIt  Auth Prompt Store (global trigger from any component)
// ============================================================
import { create } from 'zustand';
import type { AuthPromptAction } from '@/components/AuthPromptSheet';

interface AuthPromptState {
  isVisible: boolean;
  action: AuthPromptAction;
  onSuccess: (() => void) | null;
  show: (action: AuthPromptAction, onSuccess?: () => void) => void;
  hide: () => void;
}

export const useAuthPromptStore = create<AuthPromptState>((set) => ({
  isVisible: false,
  action: 'vote',
  onSuccess: null,
  show: (action, onSuccess) => set({ isVisible: true, action, onSuccess: onSuccess ?? null }),
  hide: () => set({ isVisible: false, onSuccess: null }),
}));