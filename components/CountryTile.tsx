// ============================================================
// ForkIt  CountryTile
// Grid tile for Explore screen with cuisine gradient
// ============================================================
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { getCuisineGradient } from '@/constants/Gradients';
import { Colors } from '@/constants/Colors';

interface CountryTileProps {
  code: string;
  name: string;
  flag: string;
  recipeCount: number;
  topDish?: string;
}

function CountryTile({
  code,
  name,
  flag,
  recipeCount,
  topDish,
}: CountryTileProps) {
  const gradient = getCuisineGradient(code);

  return (
    <TouchableOpacity
      style={styles.wrapper}
      activeOpacity={0.85}
      onPress={() => router.push(('/discover?country=' + code) as any)}
    >
      <LinearGradient
        colors={gradient as [string, string, ...string[]]}
        style={styles.tile}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.flag}>{flag}</Text>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.count}>
          {recipeCount} {recipeCount === 1 ? 'recipe' : 'recipes'}
        </Text>
        {topDish ? (
          <Text style={styles.topDish} numberOfLines={1}>
             {topDish}
          </Text>
        ) : null}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    margin: 6,
  },
  tile: {
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 14,
    alignItems: 'center',
    gap: 4,
    minHeight: 130,
    justifyContent: 'center',
  },
  flag: {
    fontSize: 32,
    marginBottom: 2,
  },
  name: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 17,
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  count: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
  },
  topDish: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 10,
    color: Colors.fire,
    marginTop: 2,
    textAlign: 'center',
  },
});

export default React.memo(CountryTile);