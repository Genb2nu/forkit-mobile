// ============================================================
// ForkIt  ProfileHeader
// Avatar, name, tier, bio, social, follow button, edit button
// ============================================================
import { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from '@/lib/haptics';
import { Colors } from '@/constants/Colors';
import TierBadge from '@/components/TierBadge';
import CuratedBadge from '@/components/CuratedBadge';
import { useFollow } from '@/hooks/useFollow';
import { useAuthStore } from '@/stores/authStore';
import { calculateTier } from '@/lib/rewards';
import type { Profile } from '@/types';

interface ProfileHeaderProps {
  profile: Profile;
  followerCount: number;
  followingCount: number;
  isOwnProfile: boolean;
  onEditPress?: () => void;
}

const SOCIAL_ICONS: Record<string, { emoji: string; label: string }> = {
  instagram: { emoji: '', label: 'Instagram' },
  tiktok: { emoji: '', label: 'TikTok' },
  twitter: { emoji: '', label: 'X' },
  youtube: { emoji: '', label: 'YouTube' },
  facebook: { emoji: '', label: 'Facebook' },
  website: { emoji: '', label: 'Website' },
};

export default function ProfileHeader({
  profile,
  followerCount,
  followingCount,
  isOwnProfile,
  onEditPress,
}: ProfileHeaderProps) {
  const user = useAuthStore((s) => s.user);
  const isCurated = profile.username === 'forkit_curated';
  const tier = calculateTier(profile.total_votes);
  const { following, toggle: toggleFollow } = useFollow(
    profile.username,
    false
  );
  const [bioExpanded, setBioExpanded] = useState(false);

  const initial = (
    profile.display_name || profile.username || '?'
  )
    .slice(0, 1)
    .toUpperCase();

  const openSocial = useCallback((url: string) => {
    Linking.openURL(url).catch(() => {});
  }, []);

  const socialEntries = Object.entries(profile.social_links ?? {}).filter(
    ([, val]) => !!val
  );

  return (
    <View style={styles.container}>
      {/* Avatar */}
      <View style={styles.avatarWrap}>
        {profile.avatar_url ? (
          <Image
            source={{ uri: profile.avatar_url }}
            style={styles.avatar}
            contentFit="cover"
          />
        ) : (
          <LinearGradient
            colors={[Colors.fire, Colors.ember]}
            style={styles.avatar}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.avatarInitial}>{initial}</Text>
          </LinearGradient>
        )}
      </View>

      {/* Display name */}
      <Text style={styles.displayName}>
        {profile.display_name || profile.username}
      </Text>
      <Text style={styles.username}>@{profile.username}</Text>

      {/* Tier / Curated badge */}
      <View style={styles.badgeRow}>
        {isCurated ? <CuratedBadge /> : <TierBadge tier={tier} />}
      </View>

      {/* Country */}
      {profile.country ? (
        <Text style={styles.country}>{profile.country}</Text>
      ) : null}

      {/* Bio */}
      {profile.bio ? (
        <TouchableOpacity
          onPress={() => setBioExpanded(!bioExpanded)}
          activeOpacity={0.8}
        >
          <Text
            style={styles.bio}
            numberOfLines={bioExpanded ? undefined : 3}
          >
            {profile.bio}
          </Text>
          {!bioExpanded && profile.bio.length > 120 && (
            <Text style={styles.readMore}>Read more</Text>
          )}
        </TouchableOpacity>
      ) : null}

      {/* Social links */}
      {socialEntries.length > 0 && (
        <View style={styles.socialRow}>
          {socialEntries.map(([key, url]) => {
            const icon = SOCIAL_ICONS[key];
            if (!icon || !url) return null;
            return (
              <TouchableOpacity
                key={key}
                style={styles.socialBtn}
                onPress={() => openSocial(url)}
                activeOpacity={0.7}
              >
                <Text style={styles.socialEmoji}>{icon.emoji}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Follower / Following counts */}
      <View style={styles.statsRow}>
        <Text style={styles.statValue}>{followerCount}</Text>
        <Text style={styles.statLabel}>Followers</Text>
        <View style={styles.statDivider} />
        <Text style={styles.statValue}>{followingCount}</Text>
        <Text style={styles.statLabel}>Following</Text>
        <View style={styles.statDivider} />
        <Text style={styles.statValue}>
          {profile.total_votes.toLocaleString()}
        </Text>
        <Text style={styles.statLabel}>Votes</Text>
      </View>

      {/* Action buttons */}
      <View style={styles.actionRow}>
        {isOwnProfile ? (
          <TouchableOpacity
            style={styles.editBtn}
            onPress={onEditPress}
            activeOpacity={0.85}
          >
            <Text style={styles.editBtnText}> Edit Profile</Text>
          </TouchableOpacity>
        ) : !isCurated ? (
          <TouchableOpacity
            style={[
              styles.followBtn,
              following && styles.followBtnActive,
            ]}
            onPress={() => {
              Haptics.selectionAsync();
              toggleFollow();
            }}
            activeOpacity={0.85}
          >
            <Text
              style={[
                styles.followBtnText,
                following && styles.followBtnTextActive,
              ]}
            >
              {following ? 'Following' : 'Follow'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  avatarWrap: {
    marginBottom: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2.5,
    borderColor: Colors.fire,
  },
  avatarInitial: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 32,
    color: Colors.cream,
  },
  displayName: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 22,
    color: Colors.cream,
    textAlign: 'center',
  },
  username: {
    fontFamily: 'DMMono_400Regular',
    fontSize: 13,
    color: Colors.muted,
    marginTop: 2,
  },
  badgeRow: {
    marginTop: 8,
  },
  country: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: Colors.muted,
    marginTop: 6,
  },
  bio: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: 'rgba(245,240,232,0.7)',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 10,
  },
  readMore: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: Colors.fire,
    textAlign: 'center',
    marginTop: 2,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  socialBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.bg3,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialEmoji: {
    fontSize: 16,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  statValue: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: Colors.cream,
  },
  statLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: Colors.muted,
  },
  statDivider: {
    width: 1,
    height: 16,
    backgroundColor: Colors.border,
    marginHorizontal: 4,
  },
  actionRow: {
    marginTop: 14,
    width: '100%',
    alignItems: 'center',
  },
  followBtn: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.fire,
    paddingVertical: 10,
    paddingHorizontal: 36,
  },
  followBtnActive: {
    backgroundColor: Colors.fire,
  },
  followBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: Colors.fire,
  },
  followBtnTextActive: {
    color: '#fff',
  },
  editBtn: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.bg3,
    paddingVertical: 10,
    paddingHorizontal: 28,
  },
  editBtnText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: Colors.cream,
  },
});