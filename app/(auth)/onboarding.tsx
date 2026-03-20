// ============================================================
// ForkIt  Onboarding Screen
// 3-slide horizontal FlatList, stored completion in SecureStore
// ============================================================
import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ListRenderItem,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StorageAdapter } from '@/lib/storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Slide {
  key: string;
  emoji: string;
  headline: string;
  subtitle: string;
}

const SLIDES: Slide[] = [
  {
    key: '1',
    emoji: '🌮',
    headline: 'Swipe your next obsession.',
    subtitle: '300+ recipes from 20+ countries. Zero ads.',
  },
  {
    key: '2',
    emoji: '✅',
    headline: 'Cook, step by step.',
    subtitle: 'Ingredients you check off. Steps you complete. A celebration when you finish.',
  },
  {
    key: '3',
    emoji: '🏆',
    headline: 'Earn your place.',
    subtitle: 'Upload your recipes. Earn votes. Climb the leaderboard.',
  },
];

const ONBOARDING_KEY = 'onboarding_complete';

async function completeOnboarding() {
  await StorageAdapter.setItem(ONBOARDING_KEY, 'true');
}

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const flatListRef = useRef<FlatList<Slide>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleSkip = useCallback(async () => {
    await completeOnboarding();
    router.replace('/(auth)/login');
  }, []);

  const handleNext = useCallback(async () => {
    if (currentIndex < SLIDES.length - 1) {
      const nextIndex = currentIndex + 1;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setCurrentIndex(nextIndex);
    } else {
      // Last slide — "Get Started"
      await completeOnboarding();
      router.replace('/(auth)/login');
    }
  }, [currentIndex]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<{ index: number | null }> }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index);
      }
    }
  ).current;

  const renderItem: ListRenderItem<Slide> = useCallback(({ item }) => (
    <View style={[styles.slide, { width: SCREEN_WIDTH }]}>
      <Text style={styles.emoji}>{item.emoji}</Text>
      <Text style={styles.headline}>{item.headline}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>
    </View>
  ), []);

  const isLast = currentIndex === SLIDES.length - 1;

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + Spacing.lg }]}>
      {/* Skip button */}
      <TouchableOpacity
        onPress={handleSkip}
        style={[styles.skipBtn, { top: insets.top + Spacing.md }]}
        activeOpacity={0.7}
      >
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderItem}
        keyExtractor={(item) => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        scrollEventThrottle={16}
        style={styles.flatList}
      />

      {/* Pagination dots */}
      <View style={styles.dotsRow}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i === currentIndex ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>

      {/* Next / Get Started */}
      <TouchableOpacity onPress={handleNext} activeOpacity={0.9} style={styles.nextWrapper}>
        <LinearGradient
          colors={[Colors.fire, Colors.ember]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.nextBtn}
        >
          <Text style={styles.nextText}>{isLast ? 'Get Started 🚀' : 'Next →'}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: Colors.bg, alignItems: 'center' },
  skipBtn:     { position: 'absolute', right: Spacing.md, zIndex: 10 },
  skipText:    { fontFamily: 'DMSans_500Medium', fontSize: 14, color: `${Colors.cream}99` },
  flatList:    { flex: 1 },
  slide:       {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
  },
  emoji:       { fontSize: 96 },
  headline:    {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 28,
    color: Colors.cream,
    textAlign: 'center',
    lineHeight: 36,
  },
  subtitle:    {
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    color: Colors.muted,
    textAlign: 'center',
    lineHeight: 24,
  },
  dotsRow:     { flexDirection: 'row', gap: 8, marginBottom: Spacing.lg },
  dot:         { width: 8, height: 8, borderRadius: 4 },
  dotActive:   { backgroundColor: Colors.fire, width: 24 },
  dotInactive: { backgroundColor: `${Colors.cream}4D` },
  nextWrapper: { width: '80%', marginBottom: Spacing.md },
  nextBtn:     { borderRadius: 30, paddingVertical: 16, alignItems: 'center' },
  nextText:    { fontFamily: 'DMSans_600SemiBold', fontSize: 16, color: '#fff' },
});