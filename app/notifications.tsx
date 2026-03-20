// ============================================================
// ForkIt  Notifications Screen
// FlashList with unread dots, pull-to-refresh, mark-all-read
// ============================================================
import React, { useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import type { Notification, NotificationType } from '@/types';

//  Icon per notification type 
const TYPE_ICONS: Record<NotificationType, string> = {
  new_vote: '\u2764\uFE0F',
  new_follower: '\uD83D\uDC64',
  tier_upgrade: '\uD83C\uDFC6',
  recipe_featured: '\uD83C\uDF7D',
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}

function notifMessage(n: Notification): string {
  switch (n.type) {
    case 'new_vote':
      return `@${n.payload.voter_username ?? 'someone'} voted for "${n.payload.recipe_title ?? 'your recipe'}"`;
    case 'new_follower':
      return `@${n.payload.follower_username ?? 'someone'} started following you`;
    case 'tier_upgrade':
      return `You've been promoted to ${n.payload.new_tier ?? 'a new tier'}! \uD83C\uDF89`;
    case 'recipe_featured':
      return `Your recipe "${n.payload.recipe_title ?? ''}" was featured! \u2B50`;
    default:
      return 'New notification';
  }
}

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const session = useAuthStore((s) => s.session);
  const queryClient = useQueryClient();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await apiFetch('/api/notifications?limit=50');
      if (!res.ok) throw new Error('Failed');
      return res.json() as Promise<{ notifications: Notification[]; unreadCount: number }>;
    },
    enabled: !!session,
    refetchInterval: 60_000,
  });

  // Mark all as read on mount
  useEffect(() => {
    if (!session) return;
    apiFetch('/api/notifications', { method: 'PATCH' }).then(() => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    });
  }, [session, queryClient]);

  const markAllRead = useCallback(async () => {
    await apiFetch('/api/notifications', { method: 'PATCH' });
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  }, [queryClient]);

  const handleTap = useCallback((n: Notification) => {
    if (n.payload.recipe_id) {
      router.push(`/recipe/${n.payload.recipe_id}`);
    } else if (n.payload.follower_username) {
      router.push(`/profile/${n.payload.follower_username}`);
    } else if (n.payload.voter_username) {
      router.push(`/profile/${n.payload.voter_username}`);
    }
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Notification }) => (
      <TouchableOpacity
        onPress={() => handleTap(item)}
        style={[styles.row, !item.read && styles.rowUnread]}
        activeOpacity={0.7}
      >
        <Text style={styles.icon}>{TYPE_ICONS[item.type] ?? '\uD83D\uDD14'}</Text>
        <View style={styles.rowContent}>
          <Text style={styles.message}>{notifMessage(item)}</Text>
          <Text style={styles.time}>{timeAgo(item.created_at)}</Text>
        </View>
        {!item.read && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    ),
    [handleTap],
  );

  if (!session) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backBtn}>{'<'}</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Notifications</Text>
          <View style={{ width: 80 }} />
        </View>
        <View style={styles.emptyCenter}>
          <Text style={styles.emptyEmoji}>{'\uD83D\uDD14'}</Text>
          <Text style={styles.emptyTitle}>Sign in to see notifications</Text>
        </View>
      </View>
    );
  }

  const notifications = data?.notifications ?? [];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>{'<'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <TouchableOpacity onPress={markAllRead}>
          <Text style={styles.markRead}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      {notifications.length === 0 && !isLoading ? (
        <View style={styles.emptyCenter}>
          <Text style={styles.emptyEmoji}>{'\uD83C\uDF89'}</Text>
          <Text style={styles.emptyTitle}>You're all caught up!</Text>
        </View>
      ) : (
        <FlashList
          data={notifications}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={refetch}
              tintColor={Colors.fire}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: { fontSize: 24, color: Colors.cream },
  headerTitle: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 20,
    color: Colors.cream,
  },
  markRead: { fontFamily: 'DMSans_500Medium', fontSize: 13, color: Colors.fire },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: Spacing.md,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowUnread: { backgroundColor: Colors.bg3 },
  icon: { fontSize: 24, width: 32, textAlign: 'center' },
  rowContent: { flex: 1, gap: 2 },
  message: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: Colors.cream, lineHeight: 20 },
  time: { fontFamily: 'DMMono_400Regular', fontSize: 11, color: Colors.muted },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
  },
  emptyCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontFamily: 'PlayfairDisplay_900Black', fontSize: 22, color: Colors.cream },
});