// ============================================================
// ForkIt  SwipeCard
// Full Reanimated v3 + Gesture Handler implementation
// ============================================================
import React, {
  forwardRef,
  useImperativeHandle,
  useCallback,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
} from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from '@/lib/haptics';
import { Colors } from '@/constants/Colors';
import { getCuisineGradient } from '@/constants/Gradients';
import CuratedBadge from '@/components/CuratedBadge';
import type { Recipe } from '@/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
export const CARD_WIDTH = SCREEN_WIDTH - 32;
export const CARD_HEIGHT = Math.round(SCREEN_HEIGHT * 0.62);
const SWIPE_THRESHOLD = 120;
const SWIPE_VELOCITY_THRESHOLD = 600;
const SPRING_CONFIG = { damping: 14, stiffness: 100 };

export interface SwipeCardRef {
  swipeRight: () => void;
  swipeLeft: () => void;
}

interface SwipeCardProps {
  recipe: Recipe;
  onSwipeRight: () => void;
  onSwipeLeft: () => void;
  onViewDetail: () => void;
  isTop: boolean;
}

const SwipeCard = forwardRef<SwipeCardRef, SwipeCardProps>(
  ({ recipe, onSwipeRight, onSwipeLeft, onViewDetail, isTop }, ref) => {
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);
    const hasTriggeredHaptic = useSharedValue(false);

    const triggerMediumHaptic = useCallback(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }, []);
    const triggerSuccessHaptic = useCallback(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, []);
    const triggerLightHaptic = useCallback(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, []);

    const gesture = Gesture.Pan()
      .enabled(isTop)
      .onUpdate((e) => {
        translateX.value = e.translationX;
        translateY.value = e.translationY * 0.12;
        if (Math.abs(e.translationX) > 100 && !hasTriggeredHaptic.value) {
          runOnJS(triggerMediumHaptic)();
          hasTriggeredHaptic.value = true;
        }
        if (Math.abs(e.translationX) < 80) {
          hasTriggeredHaptic.value = false;
        }
      })
      .onEnd((e) => {
        const shouldSwipeRight =
          e.translationX > SWIPE_THRESHOLD ||
          e.velocityX > SWIPE_VELOCITY_THRESHOLD;
        const shouldSwipeLeft =
          e.translationX < -SWIPE_THRESHOLD ||
          e.velocityX < -SWIPE_VELOCITY_THRESHOLD;

        if (shouldSwipeRight) {
          runOnJS(triggerSuccessHaptic)();
          translateX.value = withSpring(
            SCREEN_WIDTH * 1.4,
            { velocity: e.velocityX, ...SPRING_CONFIG },
            (finished) => {
              if (finished) runOnJS(onSwipeRight)();
            }
          );
        } else if (shouldSwipeLeft) {
          runOnJS(triggerLightHaptic)();
          translateX.value = withSpring(
            -SCREEN_WIDTH * 1.4,
            { velocity: e.velocityX, ...SPRING_CONFIG },
            (finished) => {
              if (finished) runOnJS(onSwipeLeft)();
            }
          );
        } else {
          translateX.value = withSpring(0, SPRING_CONFIG);
          translateY.value = withSpring(0, SPRING_CONFIG);
          hasTriggeredHaptic.value = false;
        }
      });

    const cardStyle = useAnimatedStyle(() => {
      const rotate = (translateX.value / 300) * 15;
      return {
        transform: [
          { translateX: translateX.value },
          { translateY: translateY.value },
          { rotate: rotate + 'deg' },
        ],
      };
    });

    const rightOverlayStyle = useAnimatedStyle(() => ({
      opacity: interpolate(
        translateX.value,
        [0, 80],
        [0, 1],
        Extrapolation.CLAMP
      ),
    }));

    const leftOverlayStyle = useAnimatedStyle(() => ({
      opacity: interpolate(
        translateX.value,
        [-80, 0],
        [1, 0],
        Extrapolation.CLAMP
      ),
    }));

    // Programmatic swipe (called from action buttons via SwipeDeck ref)
    useImperativeHandle(ref, () => ({
      swipeRight: () => {
        triggerSuccessHaptic();
        translateX.value = withSpring(
          SCREEN_WIDTH * 1.4,
          { velocity: 800, ...SPRING_CONFIG },
          (finished) => {
            if (finished) runOnJS(onSwipeRight)();
          }
        );
      },
      swipeLeft: () => {
        triggerLightHaptic();
        translateX.value = withSpring(
          -SCREEN_WIDTH * 1.4,
          { velocity: 800, ...SPRING_CONFIG },
          (finished) => {
            if (finished) runOnJS(onSwipeLeft)();
          }
        );
      },
    }));

    const gradientColors = getCuisineGradient(recipe.country_code ?? '');
    const author = recipe.author;

    return (
      <GestureDetector gesture={gesture}>
        <Animated.View style={[styles.card, cardStyle]}>
          {/* Background gradient */}
          <LinearGradient
            colors={gradientColors as [string, string, ...string[]]}
            style={StyleSheet.absoluteFill}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
          />

          {/* Bottom dark overlay */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.88)']}
            style={styles.bottomOverlay}
            pointerEvents="none"
          />

          {/* Top row: country + difficulty */}
          <View style={styles.topRow}>
            <View style={styles.pill}>
              <Text style={styles.pillText}>
                {recipe.country_code ?? '🌍'}{' '}
                {recipe.country_name ?? recipe.country_code ?? 'World'}
              </Text>
            </View>
            {recipe.difficulty && (
              <View style={[styles.pill, styles.pillMuted]}>
                <Text style={styles.pillText}>{recipe.difficulty}</Text>
              </View>
            )}
          </View>

          {/* Center emoji */}
          <View style={styles.emojiWrap} pointerEvents="none">
            <Text style={styles.emoji}>{recipe.emoji ?? '🍽️'}</Text>
          </View>

          {/* Bottom content */}
          <View style={styles.bottomContent}>
            <Text style={styles.title} numberOfLines={2}>
              {recipe.title}
            </Text>
            {recipe.description ? (
              <Text style={styles.description} numberOfLines={2}>
                {recipe.description}
              </Text>
            ) : null}

            {/* Stats row */}
            <View style={styles.statsRow}>
              {recipe.time_minutes ? (
                <Text style={styles.stat}>⏱ {recipe.time_minutes}m</Text>
              ) : null}
              {recipe.servings ? (
                <Text style={styles.stat}>👥 {recipe.servings}</Text>
              ) : null}
              <Text style={styles.stat}>❤️ {recipe.total_votes ?? 0}</Text>
            </View>

            {/* Creator / Curated badge */}
            {recipe.source === 'curated' ? (
              <CuratedBadge />
            ) : (
              <TouchableOpacity style={styles.creatorRow} onPress={onViewDetail} activeOpacity={0.8}>
                <View style={styles.creatorAvatar}>
                  <Text style={styles.creatorInitial}>
                    {(author?.username ?? '?').slice(0, 1).toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.creatorName}>
                  @{author?.username ?? 'creator'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* SAVE overlay */}
          <Animated.View
            style={[styles.overlayContainer, styles.saveOverlay, rightOverlayStyle]}
            pointerEvents="none"
          >
            <View style={styles.savePill}>
              <Text style={styles.saveText}>❤️ SAVE</Text>
            </View>
          </Animated.View>

          {/* SKIP overlay */}
          <Animated.View
            style={[styles.overlayContainer, styles.skipOverlay, leftOverlayStyle]}
            pointerEvents="none"
          >
            <View style={styles.skipPill}>
              <Text style={styles.skipText}>✕ SKIP</Text>
            </View>
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    );
  }
);

SwipeCard.displayName = 'SwipeCard';
export default React.memo(SwipeCard);

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: Colors.bg3,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '65%',
  },
  topRow: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  pillMuted: {
    backgroundColor: 'rgba(0,0,0,0.30)',
  },
  pillText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 12,
    color: '#fff',
  },
  emojiWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 80,
  },
  bottomContent: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    gap: 6,
  },
  title: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 24,
    color: Colors.cream,
    lineHeight: 30,
  },
  description: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: 'rgba(245,240,232,0.75)',
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 2,
  },
  stat: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  creatorAvatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.fire,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorInitial: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 12,
    color: '#fff',
  },
  creatorName: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
  },
  overlayContainer: {
    position: 'absolute',
    top: 28,
  },
  saveOverlay: {
    left: 20,
    transform: [{ rotate: '-22deg' }],
  },
  skipOverlay: {
    right: 20,
    transform: [{ rotate: '22deg' }],
  },
  savePill: {
    borderWidth: 3,
    borderColor: Colors.forest,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  saveText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 20,
    color: Colors.forest,
    letterSpacing: 2,
  },
  skipPill: {
    borderWidth: 3,
    borderColor: Colors.ember,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  skipText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 20,
    color: Colors.ember,
    letterSpacing: 2,
  },
});