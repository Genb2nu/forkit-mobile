// ============================================================
// ForkIt  Recipe Detail Modal: app/recipe/[id].tsx
// Presented as Stack modal (slides up from bottom)
// ============================================================
import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { apiFetch } from '@/lib/api';
import RecipeDetail from '@/components/RecipeDetail';
import { Colors } from '@/constants/Colors';
import type { Recipe } from '@/types';

export default function RecipeModalScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const res = await apiFetch(`/api/recipes/${id}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled) setRecipe(data);
      } catch (err: any) {
        if (!cancelled) setError(err.message ?? 'Failed to load recipe');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [id]);

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Loading...', headerShown: false }} />
        <View style={styles.center}>
          <ActivityIndicator color={Colors.fire} size="large" />
        </View>
      </>
    );
  }

  if (error || !recipe) {
    return (
      <>
        <Stack.Screen options={{ title: 'Error', headerShown: false }} />
        <View style={styles.center}>
          <Text style={styles.errorEmoji}></Text>
          <Text style={styles.errorText}>
            {error ?? 'Recipe not found'}
          </Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: recipe.title,
          headerShown: false,
          presentation: 'modal',
        }}
      />
      <RecipeDetail recipe={recipe} />
    </>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  errorEmoji: {
    fontSize: 48,
  },
  errorText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 16,
    color: Colors.muted,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});