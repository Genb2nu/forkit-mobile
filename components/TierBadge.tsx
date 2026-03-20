// ============================================================
// ForkIt  TierBadge
// Per-tier styling pill (starter/hot_chef/star_creator/legend)
// ============================================================
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/Colors';
import { TIER_CONFIG } from '@/lib/rewards';
import type { RewardTier } from '@/types';

interface TierBadgeProps {
  tier: RewardTier;
}

export default function TierBadge({ tier }: TierBadgeProps) {
  const config = TIER_CONFIG[tier];

  if (tier === 'legend') {
    return (
      <LinearGradient
        colors={[Colors.fire, Colors.ember]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.badge}
      >
        <Text style={[styles.text, { color: '#fff' }]}>
          {config.emoji} {config.label}
        </Text>
      </LinearGradient>
    );
  }

  const isStarter = tier === 'starter';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: isStarter
            ? 'transparent'
            : tier === 'hot_chef'
            ? 'rgba(249,115,22,0.12)'
            : 'rgba(249,115,22,0.18)',
          borderWidth: isStarter ? 1 : 0,
          borderColor: isStarter ? Colors.muted : 'transparent',
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: isStarter ? Colors.muted : config.color,
            fontFamily: tier === 'star_creator'
              ? 'DMSans_600SemiBold'
              : 'DMSans_500Medium',
          },
        ]}
      >
        {config.emoji} {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 12,
    letterSpacing: 0.3,
  },
});