// ============================================================
// ForkIt  Podium
// Top 3 creators with spring animation on mount
// ============================================================
import { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/Colors';
import type { Profile } from '@/types';

interface PodiumEntry {
  rank: number;
  username: string;
  display_name: string;
  total_votes: number;
  month_votes?: number;
  country?: string | null;
  avatar_url?: string | null;
}

interface PodiumProps {
  entries: PodiumEntry[];
}

// Heights for each rank column
const COL_HEIGHTS = { 1: 140, 2: 110, 3: 90 };

function PodiumColumn({
  entry,
  delay,
}: {
  entry: PodiumEntry;
  delay: number;
}) {
  const translateY = useSharedValue(80);
  const opacity = useSharedValue(0);

  useEffect(() => {
    translateY.value = withDelay(
      delay,
      withSpring(0, { damping: 14, stiffness: 90 })
    );
    opacity.value = withDelay(
      delay,
      withSpring(1, { damping: 14, stiffness: 90 })
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const colHeight = COL_HEIGHTS[entry.rank as 1 | 2 | 3] ?? 90;
  const votes = entry.month_votes ?? entry.total_votes;
  const initial = (entry.display_name || entry.username || '?').slice(0, 1).toUpperCase();

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => router.push(('/profile/' + entry.username) as any)}
      style={styles.colTouchable}
    >
      <Animated.View style={[styles.column, animStyle]}>
        {/* Crown for rank 1 */}
        {entry.rank === 1 && <Text style={styles.crown}></Text>}

        {/* Avatar */}
        <View
          style={[
            styles.avatar,
            entry.rank === 1 && styles.avatarFirst,
          ]}
        >
          <LinearGradient
            colors={
              entry.rank === 1
                ? [Colors.fire, Colors.ember]
                : entry.rank === 2
                ? ['#8e44ad', '#c0392b']
                : ['#2c3e50', '#34495e']
            }
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <Text style={styles.avatarText}>{initial}</Text>
        </View>

        {/* Rank badge */}
        <View style={[styles.rankBadge, entry.rank === 1 && styles.rankBadgeFirst]}>
          <Text style={styles.rankBadgeText}>{entry.rank}</Text>
        </View>

        {/* Name */}
        <Text style={styles.username} numberOfLines={1}>
          @{entry.username}
        </Text>
        <Text style={styles.votes}>{votes.toLocaleString()} </Text>

        {/* Column bar */}
        <View style={[styles.bar, { height: colHeight }]}>
          <LinearGradient
            colors={
              entry.rank === 1
                ? [Colors.fire, Colors.ember]
                : [Colors.bg3, Colors.bg3]
            }
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          />
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function Podium({ entries }: PodiumProps) {
  if (entries.length < 3) return null;

  // Order: rank 2 (left), rank 1 (center), rank 3 (right)
  const ordered = [entries[1], entries[0], entries[2]];
  const delays = [200, 0, 400]; // Center first

  return (
    <View style={styles.container}>
      {ordered.map((entry, i) => (
        <PodiumColumn key={entry.username} entry={entry} delay={delays[i]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 32,
    paddingBottom: 8,
    gap: 8,
  },
  colTouchable: {
    flex: 1,
  },
  column: {
    alignItems: 'center',
    gap: 4,
  },
  crown: {
    fontSize: 28,
    marginBottom: -4,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  avatarFirst: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderColor: Colors.fire,
    borderWidth: 2.5,
  },
  avatarText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 18,
    color: '#fff',
    zIndex: 1,
  },
  rankBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.bg3,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -12,
  },
  rankBadgeFirst: {
    backgroundColor: Colors.fire,
    borderColor: Colors.fire,
  },
  rankBadgeText: {
    fontFamily: 'DMMono_400Regular',
    fontSize: 11,
    color: '#fff',
    fontWeight: '700',
  },
  username: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 12,
    color: Colors.cream,
    maxWidth: 90,
    textAlign: 'center',
  },
  votes: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 11,
    color: Colors.muted,
  },
  bar: {
    width: '85%',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    overflow: 'hidden',
    marginTop: 4,
  },
});