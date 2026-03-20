// ============================================================
// ForkIt  SwipeDeck
// 3-card visual stack + forwardRef + useSwipeDeck orchestration
// ============================================================
import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useEffect,
} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useSwipeDeck } from '@/hooks/useSwipeDeck';
import SwipeCard, { CARD_WIDTH, CARD_HEIGHT, SwipeCardRef } from '@/components/SwipeCard';
import { SkeletonSwipeDeck } from '@/components/ui/Skeleton';
import { Colors } from '@/constants/Colors';
import type { Recipe } from '@/types';

const SHADOW_GAP = 9;

export interface SwipeDeckRef {
  swipeRight: () => void;
  swipeLeft: () => void;
}

interface SwipeDeckProps {
  onCurrentRecipeChange?: (recipe: Recipe | null) => void;
  onViewDetail?: (recipe: Recipe) => void;
}

const SwipeDeck = forwardRef<SwipeDeckRef, SwipeDeckProps>(
  ({ onCurrentRecipeChange, onViewDetail }, ref) => {
    const topCardRef = useRef<SwipeCardRef>(null);
    const { cards, isLoading, isEmpty, isFetchingMore, onSwipeRight, onSwipeLeft, reset } =
      useSwipeDeck();

    // Notify parent whenever the top card changes
    useEffect(() => {
      onCurrentRecipeChange?.(cards[0] ?? null);
    }, [cards[0]?.id]);

    useImperativeHandle(ref, () => ({
      swipeRight: () => topCardRef.current?.swipeRight(),
      swipeLeft: () => topCardRef.current?.swipeLeft(),
    }));

    // ── Loading skeleton ────────────────────────────────────────────
    if (isLoading) {
      return (
        <View style={[styles.deckContainer, styles.centered]}>
          <SkeletonSwipeDeck />
        </View>
      );
    }

    // ── Empty state ─────────────────────────────────────────────────
    if (isEmpty) {
      return (
        <View style={[styles.deckContainer, styles.centered]}>
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🍽️</Text>
            <Text style={styles.emptyTitle}>You've seen it all!</Text>
            <Text style={styles.emptySubtitle}>
              You've swiped through every recipe we have right now.
            </Text>
            <TouchableOpacity style={styles.resetBtn} onPress={reset} activeOpacity={0.85}>
              <Text style={styles.resetBtnText}>Start Over 🔄</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    // ── No cards yet (edge case before first batch arrives) ─────────
    if (cards.length === 0) {
      return (
        <View style={[styles.deckContainer, styles.centered]}>
          <ActivityIndicator color={Colors.fire} size="large" />
        </View>
      );
    }

    return (
      <View style={styles.deckContainer}>
        {/* Shadow card 3 (furthest back) */}
        {cards[2] ? (
          <View style={[styles.cardSlot, styles.slot3]}>
            <SwipeCard
              recipe={cards[2]}
              isTop={false}
              onSwipeRight={() => {}}
              onSwipeLeft={() => {}}
              onViewDetail={() => {}}
            />
          </View>
        ) : null}

        {/* Shadow card 2 */}
        {cards[1] ? (
          <View style={[styles.cardSlot, styles.slot2]}>
            <SwipeCard
              recipe={cards[1]}
              isTop={false}
              onSwipeRight={() => {}}
              onSwipeLeft={() => {}}
              onViewDetail={() => {}}
            />
          </View>
        ) : null}

        {/* Top card (interactive) */}
        <View style={[styles.cardSlot, styles.slot1]}>
          <SwipeCard
            ref={topCardRef}
            recipe={cards[0]}
            isTop={true}
            onSwipeRight={() => onSwipeRight(cards[0])}
            onSwipeLeft={() => onSwipeLeft(cards[0])}
            onViewDetail={() => onViewDetail?.(cards[0])}
          />
        </View>

        {/* "Fetching more" indicator */}
        {isFetchingMore ? (
          <View style={styles.fetchingMore}>
            <ActivityIndicator color={Colors.muted} size="small" />
          </View>
        ) : null}
      </View>
    );
  }
);

SwipeDeck.displayName = 'SwipeDeck';
export default SwipeDeck;

const styles = StyleSheet.create({
  deckContainer: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT + SHADOW_GAP * 2,
    alignSelf: 'center',
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardSlot: {
    position: 'absolute',
    width: CARD_WIDTH,
  },
  // Top card: at the bottom of the stack area (visually front)
  slot1: {
    top: SHADOW_GAP * 2,
    zIndex: 3,
  },
  // Second card: peeking above top card
  slot2: {
    top: SHADOW_GAP,
    zIndex: 2,
    transform: [{ scale: 0.97 }],
    opacity: 0.9,
  },
  // Third card: peeking at the very top
  slot3: {
    top: 0,
    zIndex: 1,
    transform: [{ scale: 0.94 }],
    opacity: 0.8,
  },
  // Skeleton ──────────────────────────────────────────────────
  skeletonCard: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 24,
    backgroundColor: Colors.bg3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skeletonBehind1: {
    top: SHADOW_GAP * 2,
    transform: [{ scale: 0.97 }],
    opacity: 0.85,
  },
  skeletonBehind2: {
    top: SHADOW_GAP,
    transform: [{ scale: 0.94 }],
    opacity: 0.7,
  },
  // Empty state ───────────────────────────────────────────────
  emptyCard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 24,
    backgroundColor: Colors.bg3,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 32,
  },
  emptyEmoji: {
    fontSize: 72,
    marginBottom: 8,
  },
  emptyTitle: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 26,
    color: Colors.cream,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: Colors.muted,
    textAlign: 'center',
    lineHeight: 22,
  },
  resetBtn: {
    marginTop: 8,
    backgroundColor: Colors.fire,
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 32,
  },
  resetBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: '#fff',
  },
  fetchingMore: {
    position: 'absolute',
    bottom: -28,
    alignSelf: 'center',
  },
});