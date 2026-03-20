// ============================================================
// ForkIt — useNotifications Hook
// Polls unread count every 60s, provides data for badge
// ============================================================
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import type { Notification } from '@/types';

interface NotificationsData {
  notifications: Notification[];
  unreadCount: number;
}

export function useNotifications() {
  const session = useAuthStore((s) => s.session);

  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: async (): Promise<NotificationsData> => {
      const res = await apiFetch('/api/notifications?limit=50');
      if (!res.ok) throw new Error('Failed to fetch notifications');
      return res.json();
    },
    enabled: !!session,
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  return {
    unreadCount: data?.unreadCount ?? 0,
    notifications: data?.notifications ?? [],
  };
}
