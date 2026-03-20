// ============================================================
// ForkIt  LeaderboardRow
// Ranked user row with progress bar and avatar
// ============================================================
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Colors } from '@/constants/Colors';

interface LeaderboardRowProps {
  rank: number;
  username: string;
  displayName: string;
  country?: string | null;
  totalVotes: number;
  monthVotes?: number;
  maxVotes: number; // rank 1 votes for progress bar
}

function LeaderboardRow({
  rank,
  username,
  displayName,
  country,
  totalVotes,
  monthVotes,
  maxVotes,
}: LeaderboardRowProps) {
  const votes = monthVotes ?? totalVotes;
  const pct = maxVotes > 0 ? Math.min((votes / maxVotes) * 100, 100) : 0;
  const initial = (displayName || username || '?').slice(0, 1).toUpperCase();

  return (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={0.8}
      onPress={() => router.push(('/profile/' + username) as any)}
    >
      {/* Rank */}
      <Text style={styles.rank}>{rank}</Text>

      {/* Avatar */}
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initial}</Text>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.username} numberOfLines={1}>
            @{username}
          </Text>
          {country ? (
            <Text style={styles.country}>{country}</Text>
          ) : null}
        </View>
        {/* Progress bar */}
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${pct}%` }]} />
        </View>
      </View>

      {/* Votes */}
      <Text style={styles.votes}>{votes.toLocaleString()} </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rank: {
    fontFamily: 'DMMono_400Regular',
    fontSize: 13,
    color: Colors.muted,
    width: 28,
    textAlign: 'center',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.bg3,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: Colors.cream,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  username: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: Colors.cream,
    maxWidth: 140,
  },
  country: {
    fontSize: 14,
  },
  progressBar: {
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.bg3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: Colors.fire,
  },
  votes: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: Colors.muted,
  },
});

export default React.memo(LeaderboardRow);