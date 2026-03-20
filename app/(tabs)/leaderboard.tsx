// ============================================================
// ForkIt  Leaderboard Screen (Hall of Flavor)
// Segmented filter, Podium, FlashList of LeaderboardRow
// ============================================================
import { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import AppHeader from '@/components/AppHeader';
import Podium from '@/components/Podium';
import LeaderboardRow from '@/components/LeaderboardRow';
import { SkeletonLeaderboard } from '@/components/ui/Skeleton';
import { Colors } from '@/constants/Colors';
import { apiFetch } from '@/lib/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const FILTERS = ['alltime', 'month', 'rising'] as const;
type FilterKey = (typeof FILTERS)[number];
const FILTER_LABELS: Record<FilterKey, string> = {
  alltime: 'All Time',
  month: 'This Month',
  rising: 'Rising Stars',
};
const TAB_COUNT = FILTERS.length;
const TAB_PADDING = 16;
const TAB_WIDTH = (SCREEN_WIDTH - TAB_PADDING * 2) / TAB_COUNT;

interface RankedProfile {
  id: string;
  username: string;
  display_name: string;
  country: string | null;
  total_votes: number;
  month_votes?: number;
  rank: number;
}

async function fetchLeaderboard(filter: FilterKey): Promise<RankedProfile[]> {
  const res = await apiFetch(`/api/leaderboard?filter=${filter}&limit=50`);
  if (!res.ok) throw new Error('Failed to fetch leaderboard');
  const data = await res.json();
  return data.rankings ?? [];
}

export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<FilterKey>('alltime');
  const indicatorX = useSharedValue(0);

  const { data: rankings = [], isLoading } = useQuery({
    queryKey: ['leaderboard', filter],
    queryFn: () => fetchLeaderboard(filter),
    staleTime: 1000 * 60 * 5,
  });

  const switchFilter = useCallback((f: FilterKey, index: number) => {
    setFilter(f);
    indicatorX.value = withTiming(index * TAB_WIDTH, { duration: 250 });
  }, []);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  const podiumEntries = rankings.slice(0, 3);
  const listEntries = rankings.slice(3);
  const maxVotes = rankings[0]
    ? (rankings[0].month_votes ?? rankings[0].total_votes)
    : 1;

  const renderItem = useCallback(
    ({ item }: { item: RankedProfile }) => (
      <LeaderboardRow
        rank={item.rank}
        username={item.username}
        displayName={item.display_name}
        country={item.country}
        totalVotes={item.total_votes}
        monthVotes={item.month_votes}
        maxVotes={maxVotes}
      />
    ),
    [maxVotes]
  );

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader />

      {/* Title */}
      <Text style={styles.title}>Hall of Flavor </Text>

      {/* Segmented filter */}
      <View style={styles.segmented}>
        <View style={styles.segmentedRow}>
          {FILTERS.map((f, i) => (
            <TouchableOpacity
              key={f}
              style={styles.segmentedTab}
              onPress={() => switchFilter(f, i)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.segmentedText,
                  filter === f && styles.segmentedTextActive,
                ]}
              >
                {FILTER_LABELS[f]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <Animated.View
          style={[styles.segmentedIndicator, { width: TAB_WIDTH }, indicatorStyle]}
        />
      </View>

      {isLoading ? (
        <SkeletonLeaderboard count={5} />
      ) : rankings.length === 0 ? (
        <View style={styles.loadingCenter}>
          <Text style={styles.emptyEmoji}></Text>
          <Text style={styles.emptyText}>No rankings yet</Text>
        </View>
      ) : (
        <FlashList
          data={listEntries}
          renderItem={renderItem}
          keyExtractor={(item) => item.username}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            podiumEntries.length >= 3 ? (
              <Podium entries={podiumEntries} />
            ) : null
          }
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  title: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 28,
    color: Colors.cream,
    paddingHorizontal: 16,
    marginTop: 4,
  },
  // Segmented control
  segmented: {
    marginHorizontal: TAB_PADDING,
    marginTop: 14,
    marginBottom: 4,
  },
  segmentedRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  segmentedTab: {
    width: TAB_WIDTH,
    paddingVertical: 10,
    alignItems: 'center',
  },
  segmentedText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: Colors.muted,
  },
  segmentedTextActive: {
    color: Colors.fire,
  },
  segmentedIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: 2.5,
    backgroundColor: Colors.fire,
    borderRadius: 2,
  },
  // Content
  listContent: {
    paddingBottom: 80,
  },
  loadingCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: Colors.muted,
  },
});