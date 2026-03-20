// ============================================================
// ForkIt  Discover (Swipe Feed)  app/(tabs)/index.tsx
// ============================================================
import { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from '@/lib/haptics';
import AppHeader from '@/components/AppHeader';
import SwipeDeck, { SwipeDeckRef } from '@/components/SwipeDeck';
import { useSwipeStore } from '@/stores/swipeStore';
import { getCuisineGradient } from '@/constants/Gradients';
import { Colors } from '@/constants/Colors';
import type { Recipe } from '@/types';

// ── Saved recipe chip strip ──────────────────────────────────────────────────
function SavedStrip() {
  const savedChips = useSwipeStore((s) => s.savedChips);
  if (savedChips.length === 0) return null;

  const recent = [...savedChips].reverse().slice(0, 10);

  return (
    <View style={stripStyles.wrapper}>
      <Text style={stripStyles.label}>Saved</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={stripStyles.content}
      >
        {recent.map((chip) => (
          <TouchableOpacity
            key={chip.id}
            onPress={() => router.push('/recipe/' + chip.id as any)}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={getCuisineGradient(chip.country_code) as [string, string, ...string[]]}
              style={stripStyles.chip}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={stripStyles.chipEmoji}>{chip.emoji}</Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const stripStyles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    marginTop: 12,
    gap: 6,
  },
  label: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 11,
    color: Colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginLeft: 2,
  },
  content: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipEmoji: {
    fontSize: 22,
  },
});

// ── Action buttons ───────────────────────────────────────────────────────────
interface ActionButtonsProps {
  onSkip: () => void;
  onDetail: () => void;
  onSave: () => void;
  canDetail: boolean;
}

function ActionButtons({ onSkip, onDetail, onSave, canDetail }: ActionButtonsProps) {
  return (
    <View style={actionStyles.row}>
      {/* Skip / Left swipe */}
      <TouchableOpacity
        style={[actionStyles.btn, actionStyles.skipBtn]}
        onPress={onSkip}
        activeOpacity={0.8}
        accessibilityLabel="Skip recipe"
        accessibilityRole="button"
        accessibilityHint="Swipe left to skip this recipe"
      >
        <Text style={actionStyles.skipIcon}>✕</Text>
      </TouchableOpacity>

      {/* View detail */}
      <TouchableOpacity
        style={[actionStyles.btn, actionStyles.detailBtn, !canDetail && actionStyles.disabled]}
        onPress={onDetail}
        activeOpacity={0.8}
        disabled={!canDetail}
        accessibilityLabel="View recipe details"
        accessibilityRole="button"
        accessibilityHint="Open full recipe details"
      >
        <Text style={actionStyles.detailIcon}>📖</Text>
      </TouchableOpacity>

      {/* Save / Right swipe */}
      <TouchableOpacity
        style={[actionStyles.btn, actionStyles.saveBtn]}
        onPress={onSave}
        activeOpacity={0.8}
        accessibilityLabel="Save recipe"
        accessibilityRole="button"
        accessibilityHint="Swipe right to save this recipe"
      >
        <Text style={actionStyles.saveIcon}>♥</Text>
      </TouchableOpacity>
    </View>
  );
}

const actionStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    marginTop: 20,
  },
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 100,
  },
  skipBtn: {
    width: 58,
    height: 58,
    borderWidth: 2.5,
    borderColor: Colors.ember,
    backgroundColor: 'rgba(239,68,68,0.08)',
  },
  saveBtn: {
    width: 58,
    height: 58,
    borderWidth: 2.5,
    borderColor: Colors.forest,
    backgroundColor: 'rgba(34,197,94,0.08)',
  },
  detailBtn: {
    width: 46,
    height: 46,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.bg3,
  },
  disabled: {
    opacity: 0.3,
  },
  skipIcon: { fontSize: 22, color: Colors.ember },
  saveIcon: { fontSize: 22, color: Colors.forest },
  detailIcon: { fontSize: 18 },
});

// ── Main Discover screen ─────────────────────────────────────────────────────
export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const deckRef = useRef<SwipeDeckRef>(null);
  const [currentRecipe, setCurrentRecipe] = useState<Recipe | null>(null);

  const handleCurrentRecipeChange = useCallback((recipe: Recipe | null) => {
    setCurrentRecipe(recipe);
  }, []);

  const handleSkip = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    deckRef.current?.swipeLeft();
  }, []);

  const handleSave = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    deckRef.current?.swipeRight();
  }, []);

  const handleDetail = useCallback(() => {
    if (!currentRecipe) return;
    Haptics.selectionAsync();
    router.push('/recipe/' + currentRecipe.id as any);
  }, [currentRecipe]);

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <AppHeader />

      {/* Deck area */}
      <View style={styles.deckArea}>
        <SwipeDeck
          ref={deckRef}
          onCurrentRecipeChange={handleCurrentRecipeChange}
          onViewDetail={(r) => { Haptics.selectionAsync(); router.push('/recipe/' + r.id as any); }}
        />
      </View>

      {/* Action buttons */}
      <ActionButtons
        onSkip={handleSkip}
        onDetail={handleDetail}
        onSave={handleSave}
        canDetail={!!currentRecipe}
      />

      {/* Saved strip */}
      <SavedStrip />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  deckArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
  },
});