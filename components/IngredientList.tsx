// ============================================================
// ForkIt  IngredientList
// Servings adjuster, check/uncheck rows, progress counter
// ============================================================
import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
  useSharedValue,
  interpolateColor,
} from 'react-native-reanimated';
import * as Haptics from '@/lib/haptics';
import { Colors } from '@/constants/Colors';
import type { Ingredient } from '@/types';

interface IngredientListProps {
  ingredients: Ingredient[];
  baseServings: number;
}

//  Single Ingredient Row 
function IngredientRow({
  ingredient,
  checked,
  onToggle,
}: {
  ingredient: Ingredient;
  checked: boolean;
  onToggle: () => void;
}) {
  const progress = useSharedValue(checked ? 1 : 0);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      ['transparent', 'rgba(34,197,94,0.06)']
    ),
    opacity: 0.5 + (1 - progress.value) * 0.5,
  }));

  const handlePress = () => {
    progress.value = withTiming(checked ? 0 : 1, { duration: 250 });
    onToggle();
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      <Animated.View style={[styles.row, animatedStyle]}>
        <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
          {checked && <Text style={styles.checkmark}></Text>}
        </View>
        <Text
          style={[
            styles.ingredientText,
            checked && styles.ingredientTextChecked,
          ]}
        >
          {ingredient.text}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

//  Main IngredientList 
export default function IngredientList({
  ingredients,
  baseServings,
}: IngredientListProps) {
  const [servings, setServings] = useState(baseServings);
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());

  const sorted = useMemo(
    () => [...ingredients].sort((a, b) => a.sort_order - b.sort_order),
    [ingredients]
  );

  const total = sorted.length;
  const doneCount = checkedIds.size;
  const progressPct = total > 0 ? (doneCount / total) * 100 : 0;

  const toggleItem = useCallback((id: string) => {
    Haptics.selectionAsync();
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const checkAll = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (doneCount === total) {
      setCheckedIds(new Set());
    } else {
      setCheckedIds(new Set(sorted.map((i) => i.id)));
    }
  }, [doneCount, total, sorted]);

  const decServings = () => {
    if (servings > 1) {
      Haptics.selectionAsync();
      setServings((s) => s - 1);
    }
  };
  const incServings = () => {
    Haptics.selectionAsync();
    setServings((s) => s + 1);
  };

  return (
    <View style={styles.container}>
      {/* Servings adjuster + Check all */}
      <View style={styles.topRow}>
        <View style={styles.servingsRow}>
          <TouchableOpacity onPress={decServings} style={styles.servingsBtn} activeOpacity={0.7}>
            <Text style={styles.servingsBtnText}></Text>
          </TouchableOpacity>
          <Text style={styles.servingsLabel}>{servings} servings</Text>
          <TouchableOpacity onPress={incServings} style={styles.servingsBtn} activeOpacity={0.7}>
            <Text style={styles.servingsBtnText}>+</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={checkAll} activeOpacity={0.7}>
          <Text style={styles.checkAllText}>
            {doneCount === total ? 'Uncheck all' : 'Check all'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Progress */}
      <View style={styles.progressRow}>
        <Text style={styles.progressText}>
          {doneCount} of {total} prepared
        </Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
        </View>
      </View>

      {/* Ingredient rows */}
      {sorted.map((ing) => (
        <IngredientRow
          key={ing.id}
          ingredient={ing}
          checked={checkedIds.has(ing.id)}
          onToggle={() => toggleItem(ing.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  servingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  servingsBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.bg3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servingsBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 18,
    color: Colors.cream,
    marginTop: -2,
  },
  servingsLabel: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: Colors.cream,
  },
  checkAllText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 13,
    color: Colors.fire,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  progressText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: Colors.muted,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.bg3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: Colors.fire,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.forest,
    borderColor: Colors.forest,
  },
  checkmark: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  ingredientText: {
    flex: 1,
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: Colors.cream,
    lineHeight: 21,
  },
  ingredientTextChecked: {
    textDecorationLine: 'line-through',
    color: Colors.muted,
  },
});