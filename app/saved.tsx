// ============================================================
// ForkIt  Saved Recipes Screen
// FlashList 2-col, swipe-to-delete with undo toast
// ============================================================
import React, { useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
  Animated as RNAnimated,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as Haptics from '@/lib/haptics';
import { Swipeable } from 'react-native-gesture-handler';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import RecipeCard from '@/components/RecipeCard';
import type { Recipe } from '@/types';

const SCREEN_W = Dimensions.get('window').width;

export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const session = useAuthStore((s) => s.session);
  const queryClient = useQueryClient();
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['saved'],
    queryFn: async () => {
      const res = await apiFetch('/api/saves');
      if (!res.ok) throw new Error('Failed to fetch');
      const json = await res.json();
      return json.recipes as Recipe[];
    },
    enabled: !!session,
  });

  const removeMutation = useMutation({
    mutationFn: async (recipeId: string) => {
      const res = await apiFetch('/api/saves', {
        method: 'POST',
        body: JSON.stringify({ recipeId }),
      });
      if (!res.ok) throw new Error('Failed');
    },
    onMutate: async (recipeId) => {
      await queryClient.cancelQueries({ queryKey: ['saved'] });
      const prev = queryClient.getQueryData<Recipe[]>(['saved']);
      queryClient.setQueryData<Recipe[]>(['saved'], (old) =>
        (old ?? []).filter((r) => r.id !== recipeId),
      );
      return { prev };
    },
    onError: (_err, _id, context) => {
      if (context?.prev) {
        queryClient.setQueryData(['saved'], context.prev);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['saved'] }),
  });

  const handleRemove = useCallback(
    (recipe: Recipe) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      removeMutation.mutate(recipe.id);

      // Simple undo via Alert (3s auto-dismiss isn't possible with Alert, so
      // we use a manual approach)
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
      Alert.alert('Removed', `"${recipe.title}" removed from saved`, [
        {
          text: 'Undo',
          onPress: () => {
            // Re-save
            apiFetch('/api/saves', {
              method: 'POST',
              body: JSON.stringify({ recipeId: recipe.id }),
            }).then(() => queryClient.invalidateQueries({ queryKey: ['saved'] }));
          },
        },
        { text: 'OK', style: 'cancel' },
      ]);
    },
    [removeMutation, queryClient],
  );

  const renderRightActions = useCallback(
    (
      _progress: RNAnimated.AnimatedInterpolation<number>,
      _dragX: RNAnimated.AnimatedInterpolation<number>,
    ) => (
      <View style={styles.deleteAction}>
        <Text style={styles.deleteActionText}>Delete</Text>
      </View>
    ),
    [],
  );

  const renderItem = useCallback(
    ({ item }: { item: Recipe }) => (
      <View style={styles.cardWrapper}>
        <Swipeable
          renderRightActions={renderRightActions}
          onSwipeableOpen={() => handleRemove(item)}
          overshootRight={false}
        >
          <RecipeCard recipe={item} />
        </Swipeable>
      </View>
    ),
    [renderRightActions, handleRemove],
  );

  // Guest guard
  if (!session) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backBtn}>{'<'}</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Saved Recipes</Text>
          <View style={{ width: 32 }} />
        </View>
        <View style={styles.emptyCenter}>
          <Text style={styles.emptyEmoji}>{''}</Text>
          <Text style={styles.emptyTitle}>Sign in to see saved</Text>
          <TouchableOpacity
            onPress={() => router.push('/(auth)/login')}
            style={styles.ctaBtn}
          >
            <Text style={styles.ctaBtnText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const recipes = data ?? [];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>{'<'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{''} Saved Recipes</Text>
        <View style={{ width: 32 }} />
      </View>

      {isLoading ? (
        <View style={styles.emptyCenter}>
          <Text style={styles.emptyEmoji}>{''}</Text>
        </View>
      ) : recipes.length === 0 ? (
        <View style={styles.emptyCenter}>
          <Text style={styles.emptyEmoji}>{''}</Text>
          <Text style={styles.emptyTitle}>Nothing saved yet</Text>
          <Text style={styles.emptySub}>Start swiping! {''}</Text>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/')}
            style={styles.ctaBtn}
          >
            <Text style={styles.ctaBtnText}>Discover Recipes</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlashList
          data={recipes}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onRefresh={refetch}
          refreshing={isLoading}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: { fontSize: 24, color: Colors.cream },
  headerTitle: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 20,
    color: Colors.cream,
  },
  listContent: { paddingHorizontal: Spacing.md, paddingTop: Spacing.md },
  cardWrapper: { flex: 1, padding: Spacing.xs },
  deleteAction: {
    backgroundColor: Colors.ember,
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    borderRadius: 12,
    marginBottom: Spacing.sm,
  },
  deleteActionText: { fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: '#fff' },
  emptyCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontFamily: 'PlayfairDisplay_900Black', fontSize: 22, color: Colors.cream },
  emptySub: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: Colors.muted },
  ctaBtn: {
    backgroundColor: Colors.fire,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 28,
    marginTop: Spacing.md,
  },
  ctaBtnText: { fontFamily: 'DMSans_600SemiBold', fontSize: 15, color: '#fff' },
});