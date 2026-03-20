// ============================================================
// ForkIt  Skeleton (Reanimated shimmer)
// Variants: card, row, circle, tile, grid-cell
// ============================================================
import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/Colors';

const SCREEN_W = Dimensions.get('window').width;

//  Base shimmer block 
function ShimmerBlock({ style }: { style?: ViewStyle | ViewStyle[] }) {
  const x = useSharedValue(0);

  useEffect(() => {
    x.value = withRepeat(withTiming(1, { duration: 1200 }), -1, false);
  }, [x]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(
          x.value,
          [0, 1],
          [-SCREEN_W, SCREEN_W],
        ),
      },
    ],
  }));

  return (
    <View style={[styles.shimmerWrap, style]}>
      <Animated.View style={[StyleSheet.absoluteFill, animStyle]}>
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.04)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

//  Variant: SwipeCard skeleton 
export function SkeletonCard() {
  const cardW = SCREEN_W - 32;
  const cardH = Math.round(Dimensions.get('window').height * 0.62);
  return (
    <View style={{ width: cardW, height: cardH, borderRadius: 24, overflow: 'hidden' }}>
      <ShimmerBlock style={{ width: cardW, height: cardH, borderRadius: 24 }} />
      <View style={styles.cardBottom}>
        <ShimmerBlock style={styles.cardTitle} />
        <ShimmerBlock style={styles.cardSub} />
        <View style={styles.cardRow}>
          <ShimmerBlock style={styles.cardChip} />
          <ShimmerBlock style={styles.cardChip} />
          <ShimmerBlock style={styles.cardChip} />
        </View>
      </View>
    </View>
  );
}

//  Variant: Leaderboard row skeleton 
export function SkeletonRow() {
  return (
    <View style={styles.row}>
      <ShimmerBlock style={styles.rowRank} />
      <ShimmerBlock style={styles.rowAvatar} />
      <View style={styles.rowInfo}>
        <ShimmerBlock style={styles.rowName} />
        <ShimmerBlock style={styles.rowBar} />
      </View>
      <ShimmerBlock style={styles.rowVotes} />
    </View>
  );
}

//  Variant: Circle (avatar) 
export function SkeletonCircle({ size = 40 }: { size?: number }) {
  return <ShimmerBlock style={{ width: size, height: size, borderRadius: size / 2 }} />;
}

//  Variant: Country tile skeleton 
export function SkeletonTile() {
  return (
    <View style={styles.tileWrap}>
      <ShimmerBlock style={styles.tile} />
    </View>
  );
}

//  Variant: Profile grid cell skeleton 
export function SkeletonGridCell() {
  const cellSize = (SCREEN_W - 4 * 4) / 3;
  return (
    <View style={{ width: cellSize, height: cellSize + 10, margin: 2 }}>
      <ShimmerBlock style={{ flex: 1, borderRadius: 12 }} />
    </View>
  );
}

//  Composed: SwipeDeck loading (1 skeleton card) 
export function SkeletonSwipeDeck() {
  return (
    <View style={styles.deckContainer}>
      <SkeletonCard />
    </View>
  );
}

//  Composed: Leaderboard rows 
export function SkeletonLeaderboard({ count = 5 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </View>
  );
}

//  Composed: Explore tiles 
export function SkeletonExploreGrid({ count = 8 }: { count?: number }) {
  return (
    <View style={styles.tileGrid}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonTile key={i} />
      ))}
    </View>
  );
}

//  Composed: Profile grid 
export function SkeletonProfileGrid({ count = 6 }: { count?: number }) {
  return (
    <View style={styles.profileGrid}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonGridCell key={i} />
      ))}
    </View>
  );
}

//  Default export (simple shimmer block) 
interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
}
export default function Skeleton({
  width = '100%',
  height = 16,
  borderRadius = 8,
}: SkeletonProps) {
  return (
    <ShimmerBlock
      style={{ width: width as number, height, borderRadius }}
    />
  );
}

const styles = StyleSheet.create({
  shimmerWrap: {
    backgroundColor: Colors.bg3,
    overflow: 'hidden',
  },
  // Card
  cardBottom: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    gap: 10,
  },
  cardTitle: { width: '70%', height: 22, borderRadius: 6 },
  cardSub: { width: '50%', height: 14, borderRadius: 4 },
  cardRow: { flexDirection: 'row', gap: 8 },
  cardChip: { width: 56, height: 14, borderRadius: 4 },
  // Row
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowRank: { width: 24, height: 14, borderRadius: 4 },
  rowAvatar: { width: 36, height: 36, borderRadius: 18 },
  rowInfo: { flex: 1, gap: 6 },
  rowName: { width: '60%', height: 14, borderRadius: 4 },
  rowBar: { width: '80%', height: 3, borderRadius: 2 },
  rowVotes: { width: 40, height: 14, borderRadius: 4 },
  // Tile
  tileWrap: { flex: 1, margin: 6 },
  tile: { borderRadius: 16, minHeight: 130 },
  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 10 },
  // Profile grid
  profileGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 4 },
  deckContainer: { alignItems: 'center', justifyContent: 'center' },
});