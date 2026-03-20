// ============================================================
// ForkIt  EmojiPicker
// Bottom sheet with 6-column food emoji grid
// ============================================================
import React, { useCallback, useMemo, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';

const FOOD_EMOJIS = [
  '','','','','','','','','','','','',
  '','','','','','','','','','','','',
  '','','','','','','','','','','','',
  '','','','','','','','','','','','',
  '','','','','','','','','','','','',
  '','','','','','','','','','','','',
  '','','','','','','','','','','','',
];

const NUM_COLS = 6;

interface Props {
  selected: string;
  onSelect: (emoji: string) => void;
}

export default function EmojiPicker({ selected, onSelect }: Props) {
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['50%'], []);

  const open = useCallback(() => sheetRef.current?.expand(), []);
  const close = useCallback(() => sheetRef.current?.close(), []);

  const renderBackdrop = useCallback(
    (props: React.ComponentProps<typeof BottomSheetBackdrop>) => (
      <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} opacity={0.5} />
    ),
    [],
  );

  return (
    <>
      <TouchableOpacity onPress={open} style={styles.trigger} activeOpacity={0.8}>
        <Text style={styles.triggerEmoji}>{selected || ''}</Text>
        <Text style={styles.triggerLabel}>{selected ? 'Change emoji' : 'Pick an emoji'}</Text>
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
        <Text style={styles.sheetTitle}>Pick a food emoji</Text>
        <FlatList
          data={FOOD_EMOJIS}
          keyExtractor={(item, i) => `${item}-${i}`}
          numColumns={NUM_COLS}
          contentContainerStyle={styles.grid}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => { onSelect(item); close(); }}
              style={[
                styles.emojiCell,
                item === selected && styles.emojiSelected,
              ]}
              activeOpacity={0.7}
            >
              <Text style={styles.emoji}>{item}</Text>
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
  triggerEmoji: { fontSize: 28 },
  triggerLabel: { fontFamily: 'DMSans_500Medium', fontSize: 14, color: Colors.muted },
  sheetBg: { backgroundColor: Colors.bg2 },
  sheetTitle: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 18,
    color: Colors.cream,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  grid: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xxl },
  emojiCell: {
    flex: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    margin: 3,
  },
  emojiSelected: { backgroundColor: `${Colors.fire}33`, borderRadius: 10 },
  emoji: { fontSize: 28 },
});