// ============================================================
// ForkIt  Explore Screen
// Country grid with search, stats strip, FlashList
// ============================================================
import { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import AppHeader from '@/components/AppHeader';
import CountryTile from '@/components/CountryTile';
import { SkeletonExploreGrid } from '@/components/ui/Skeleton';
import { Colors } from '@/constants/Colors';
import { apiFetch } from '@/lib/api';

interface CountryData {
  code: string;
  name: string;
  flag: string;
  recipe_count: number;
  top_dish?: string;
}

async function fetchCountries(): Promise<CountryData[]> {
  const res = await apiFetch('/api/recipes?limit=200');
  if (!res.ok) return [];
  const data = await res.json();
  const recipes = data.recipes ?? data ?? [];
  const map = new Map<string, CountryData>();
  for (const r of recipes) {
    if (!r.country_code) continue;
    const existing = map.get(r.country_code);
    if (existing) {
      existing.recipe_count += 1;
    } else {
      map.set(r.country_code, {
        code: r.country_code,
        name: r.country_name ?? r.country_code,
        flag: r.country_flag ?? '',
        recipe_count: 1,
        top_dish: r.title,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.recipe_count - a.recipe_count);
}

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');

  const { data: countries = [], isLoading } = useQuery({
    queryKey: ['countries'],
    queryFn: fetchCountries,
    staleTime: 1000 * 60 * 10,
  });

  const filtered = useMemo(() => {
    if (!search.trim()) return countries;
    const q = search.toLowerCase();
    return countries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [countries, search]);

  const totalRecipes = useMemo(
    () => countries.reduce((sum, c) => sum + c.recipe_count, 0),
    [countries]
  );

  const renderItem = useCallback(
    ({ item }: { item: CountryData }) => (
      <CountryTile
        code={item.code}
        name={item.name}
        flag={item.flag}
        recipeCount={item.recipe_count}
        topDish={item.top_dish}
      />
    ),
    []
  );

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader />

      {/* Title + Search */}
      <View style={styles.header}>
        <Text style={styles.title}>Explore </Text>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}></Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search countries..."
            placeholderTextColor={Colors.muted}
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
          />
        </View>
      </View>

      {/* Stats strip */}
      <View style={styles.statsStrip}>
        <Text style={styles.statText}>
          {totalRecipes} recipes  {countries.length} countries
        </Text>
      </View>

      {/* Country grid */}
      {isLoading ? (
        <SkeletonExploreGrid count={8} />
      ) : (
        <FlashList
          data={filtered}
          renderItem={renderItem}
          keyExtractor={(item) => item.code}
          numColumns={2}
          contentContainerStyle={styles.gridContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyCenter}>
              <Text style={styles.emptyEmoji}></Text>
              <Text style={styles.emptyText}>
                {search ? 'No countries match your search' : 'No countries found'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    paddingHorizontal: 16,
    gap: 12,
    marginTop: 4,
  },
  title: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 28,
    color: Colors.cream,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: Colors.cream,
    paddingVertical: 12,
  },
  statsStrip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  statText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: Colors.muted,
  },
  gridContent: {
    paddingHorizontal: 10,
    paddingBottom: 80,
  },
  loadingCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: Colors.muted,
    textAlign: 'center',
  },
});