// ============================================================
// ForkIt  CountrySelector
// Searchable bottom sheet list of countries
// ============================================================
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  FlatList,
} from 'react-native';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';

export interface CountryOption {
  code: string;
  name: string;
  flag: string;
}

// Comprehensive country list (top cuisines first)
const COUNTRIES: CountryOption[] = [
  { code: 'PH', name: 'Philippines', flag: '\uD83C\uDDF5\uD83C\uDDED' },
  { code: 'ID', name: 'Indonesia', flag: '\uD83C\uDDEE\uD83C\uDDE9' },
  { code: 'SG', name: 'Singapore', flag: '\uD83C\uDDF8\uD83C\uDDEC' },
  { code: 'TH', name: 'Thailand', flag: '\uD83C\uDDF9\uD83C\uDDED' },
  { code: 'VN', name: 'Vietnam', flag: '\uD83C\uDDFB\uD83C\uDDF3' },
  { code: 'JP', name: 'Japan', flag: '\uD83C\uDDEF\uD83C\uDDF5' },
  { code: 'KR', name: 'South Korea', flag: '\uD83C\uDDF0\uD83C\uDDF7' },
  { code: 'CN', name: 'China', flag: '\uD83C\uDDE8\uD83C\uDDF3' },
  { code: 'IN', name: 'India', flag: '\uD83C\uDDEE\uD83C\uDDF3' },
  { code: 'MY', name: 'Malaysia', flag: '\uD83C\uDDF2\uD83C\uDDFE' },
  { code: 'IT', name: 'Italy', flag: '\uD83C\uDDEE\uD83C\uDDF9' },
  { code: 'MX', name: 'Mexico', flag: '\uD83C\uDDF2\uD83C\uDDFD' },
  { code: 'FR', name: 'France', flag: '\uD83C\uDDEB\uD83C\uDDF7' },
  { code: 'US', name: 'United States', flag: '\uD83C\uDDFA\uD83C\uDDF8' },
  { code: 'GB', name: 'United Kingdom', flag: '\uD83C\uDDEC\uD83C\uDDE7' },
  { code: 'ES', name: 'Spain', flag: '\uD83C\uDDEA\uD83C\uDDF8' },
  { code: 'GR', name: 'Greece', flag: '\uD83C\uDDEC\uD83C\uDDF7' },
  { code: 'TR', name: 'Turkey', flag: '\uD83C\uDDF9\uD83C\uDDF7' },
  { code: 'LB', name: 'Lebanon', flag: '\uD83C\uDDF1\uD83C\uDDE7' },
  { code: 'MA', name: 'Morocco', flag: '\uD83C\uDDF2\uD83C\uDDE6' },
  { code: 'ET', name: 'Ethiopia', flag: '\uD83C\uDDEA\uD83C\uDDF9' },
  { code: 'NG', name: 'Nigeria', flag: '\uD83C\uDDF3\uD83C\uDDEC' },
  { code: 'BR', name: 'Brazil', flag: '\uD83C\uDDE7\uD83C\uDDF7' },
  { code: 'PE', name: 'Peru', flag: '\uD83C\uDDF5\uD83C\uDDEA' },
  { code: 'AR', name: 'Argentina', flag: '\uD83C\uDDE6\uD83C\uDDF7' },
  { code: 'AU', name: 'Australia', flag: '\uD83C\uDDE6\uD83C\uDDFA' },
  { code: 'DE', name: 'Germany', flag: '\uD83C\uDDE9\uD83C\uDDEA' },
  { code: 'PT', name: 'Portugal', flag: '\uD83C\uDDF5\uD83C\uDDF9' },
  { code: 'EG', name: 'Egypt', flag: '\uD83C\uDDEA\uD83C\uDDEC' },
  { code: 'KE', name: 'Kenya', flag: '\uD83C\uDDF0\uD83C\uDDEA' },
  { code: 'PK', name: 'Pakistan', flag: '\uD83C\uDDF5\uD83C\uDDF0' },
  { code: 'BD', name: 'Bangladesh', flag: '\uD83C\uDDE7\uD83C\uDDE9' },
  { code: 'LK', name: 'Sri Lanka', flag: '\uD83C\uDDF1\uD83C\uDDF0' },
  { code: 'MM', name: 'Myanmar', flag: '\uD83C\uDDF2\uD83C\uDDF2' },
  { code: 'KH', name: 'Cambodia', flag: '\uD83C\uDDF0\uD83C\uDDED' },
  { code: 'LA', name: 'Laos', flag: '\uD83C\uDDF1\uD83C\uDDE6' },
  { code: 'NP', name: 'Nepal', flag: '\uD83C\uDDF3\uD83C\uDDF5' },
  { code: 'JM', name: 'Jamaica', flag: '\uD83C\uDDEF\uD83C\uDDF2' },
  { code: 'CU', name: 'Cuba', flag: '\uD83C\uDDE8\uD83C\uDDFA' },
  { code: 'SE', name: 'Sweden', flag: '\uD83C\uDDF8\uD83C\uDDEA' },
];

interface Props {
  selected: CountryOption | null;
  onSelect: (country: CountryOption) => void;
}

export default function CountrySelector({ selected, onSelect }: Props) {
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['70%'], []);
  const [search, setSearch] = useState('');

  const open = useCallback(() => {
    setSearch('');
    sheetRef.current?.expand();
  }, []);
  const close = useCallback(() => sheetRef.current?.close(), []);

  const filtered = useMemo(() => {
    if (!search.trim()) return COUNTRIES;
    const q = search.toLowerCase();
    return COUNTRIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q),
    );
  }, [search]);

  const renderBackdrop = useCallback(
    (props: React.ComponentProps<typeof BottomSheetBackdrop>) => (
      <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} opacity={0.5} />
    ),
    [],
  );

  return (
    <>
      <TouchableOpacity onPress={open} style={styles.trigger} activeOpacity={0.8}>
        {selected ? (
          <>
            <Text style={styles.flag}>{selected.flag}</Text>
            <Text style={styles.name}>{selected.name}</Text>
          </>
        ) : (
          <Text style={styles.placeholder}>Select a country</Text>
        )}
        <Text style={styles.chevron}></Text>
      </TouchableOpacity>

      <BottomSheet
        ref={sheetRef}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBg}
        handleIndicatorStyle={{ backgroundColor: Colors.muted }}
      >
        <Text style={styles.sheetTitle}>Select country</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search countries..."
          placeholderTextColor={Colors.muted}
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
        />
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.code}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: Spacing.xxl }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => { onSelect(item); close(); }}
              style={[
                styles.row,
                item.code === selected?.code && styles.rowSelected,
              ]}
              activeOpacity={0.7}
            >
              <Text style={styles.rowFlag}>{item.flag}</Text>
              <Text style={styles.rowName}>{item.name}</Text>
              {item.code === selected?.code && (
                <Text style={styles.check}></Text>
              )}
            </TouchableOpacity>
          )}
        />
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.bg2,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  flag: { fontSize: 22 },
  name: { fontFamily: 'DMSans_500Medium', fontSize: 14, color: Colors.cream, flex: 1 },
  placeholder: { fontFamily: 'DMSans_500Medium', fontSize: 14, color: Colors.muted, flex: 1 },
  chevron: { fontSize: 20, color: Colors.muted },
  sheetBg: { backgroundColor: Colors.bg2 },
  sheetTitle: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 18,
    color: Colors.cream,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  searchInput: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.bg3,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: Spacing.md,
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: Colors.cream,
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
  },
  rowSelected: { backgroundColor: `${Colors.fire}15` },
  rowFlag: { fontSize: 24 },
  rowName: { fontFamily: 'DMSans_400Regular', fontSize: 15, color: Colors.cream, flex: 1 },
  check: { fontSize: 16, color: Colors.fire },
});