// ============================================================
// ForkIt  RecipeCard (compact grid card for Saved screen)
// ============================================================
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';
import type { Recipe } from '@/types';

const SCREEN_W = Dimensions.get('window').width;
const CARD_GAP = Spacing.sm;
const CARD_W = (SCREEN_W - Spacing.md * 2 - CARD_GAP) / 2;

interface Props {
  recipe: Recipe;
}

function RecipeCard({ recipe }: Props) {
  return (
    <TouchableOpacity
      onPress={() => router.push(`/recipe/${recipe.id}`)}
      activeOpacity={0.85}
      style={styles.card}
    >
      {recipe.image_url ? (
        <Image source={{ uri: recipe.image_url }} style={styles.image} contentFit="cover" />
      ) : (
        <LinearGradient
          colors={['#2a2520', '#1a1710']}
          style={styles.image}
        >
          <Text style={styles.emojiLarge}>{recipe.emoji}</Text>
        </LinearGradient>
      )}

      <View style={styles.info}>
        <Text style={styles.flag}>{recipe.country_flag}</Text>
        <Text style={styles.title} numberOfLines={2}>{recipe.emoji} {recipe.title}</Text>
        <View style={styles.meta}>
          <Text style={styles.metaText}>{recipe.time_minutes}min</Text>
          <Text style={styles.dot}></Text>
          <Text style={styles.metaText}>{recipe.difficulty}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_W,
    backgroundColor: Colors.bg2,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: CARD_GAP,
  },
  image: {
    width: '100%',
    aspectRatio: 4 / 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiLarge: { fontSize: 42 },
  info: { padding: Spacing.sm },
  flag: { fontSize: 14, marginBottom: 2 },
  title: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: Colors.cream,
    lineHeight: 18,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  metaText: { fontFamily: 'DMMono_400Regular', fontSize: 11, color: Colors.muted },
  dot: { color: Colors.muted, fontSize: 11 },
});

export default React.memo(RecipeCard);