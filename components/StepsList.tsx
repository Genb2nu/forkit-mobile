// ============================================================
// ForkIt  StepsList
// Numbered cards, tap-to-complete, progress bar, confetti, share
// ============================================================
import { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Share,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from '@/lib/haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/Colors';
import type { RecipeStep } from '@/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface StepsListProps {
  steps: RecipeStep[];
  recipeTitle: string;
  recipeEmoji: string;
}

//  Step Card 
function StepCard({
  step,
  completed,
  onToggle,
}: {
  step: RecipeStep;
  completed: boolean;
  onToggle: () => void;
}) {
  return (
    <TouchableOpacity onPress={onToggle} activeOpacity={0.8}>
      <View style={[styles.card, completed && styles.cardCompleted]}>
        {completed && (
          <View style={styles.completedOverlay}>
            <Text style={styles.completedCheck}></Text>
          </View>
        )}
        <View style={styles.cardContent}>
          <Text style={styles.stepNumber}>
            STEP {step.step_number}
          </Text>
          <Text
            style={[styles.stepTitle, completed && styles.stepTitleDone]}
          >
            {step.title}
          </Text>
          {step.body ? (
            <Text style={styles.stepBody}>{step.body}</Text>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

//  Confetti / Completion Overlay 
function CompletionOverlay({
  visible,
  recipeTitle,
  recipeEmoji,
  onDismiss,
}: {
  visible: boolean;
  recipeTitle: string;
  recipeEmoji: string;
  onDismiss: () => void;
}) {
  const opacity = useSharedValue(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 400 });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Auto-dismiss after 8 seconds
      timerRef.current = setTimeout(() => {
        onDismiss();
      }, 8000);
    } else {
      opacity.value = withTiming(0, { duration: 300 });
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [visible]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    pointerEvents: visible ? 'auto' as const : 'none' as const,
  }));

  const handleShare = async () => {
    const message = `I just cooked ${recipeEmoji} ${recipeTitle} on ForkIt! `;
    try {
      await Share.share({ message });
    } catch {}
  };

  if (!visible) return null;

  return (
    <Animated.View style={[styles.overlay, animStyle]}>
      {/* Confetti emoji burst */}
      <Text style={styles.confettiEmoji}></Text>
      <Text style={styles.confettiTitle}>You did it!</Text>
      <Text style={styles.confettiSub}>
        {recipeEmoji} {recipeTitle}
      </Text>

      <View style={styles.shareCard}>
        <Text style={styles.shareCardText}>
          I just cooked {recipeEmoji} {recipeTitle} on ForkIt! 
        </Text>
      </View>

      <View style={styles.confettiButtons}>
        <TouchableOpacity style={styles.shareBtn} onPress={handleShare} activeOpacity={0.85}>
          <Text style={styles.shareBtnText}> Share Link</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.doneBtn} onPress={onDismiss} activeOpacity={0.85}>
          <Text style={styles.doneBtnText}>Done </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

//  Main StepsList 
export default function StepsList({
  steps,
  recipeTitle,
  recipeEmoji,
}: StepsListProps) {
  const sorted = [...steps].sort((a, b) => a.step_number - b.step_number);
  const total = sorted.length;
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [showCompletion, setShowCompletion] = useState(false);

  const doneCount = completedIds.size;
  const progressPct = total > 0 ? (doneCount / total) * 100 : 0;
  const allDone = doneCount === total && total > 0;

  const toggleStep = useCallback(
    (id: string) => {
      Haptics.selectionAsync();
      setCompletedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    []
  );

  // Show confetti when all steps completed
  useEffect(() => {
    if (allDone && !showCompletion) {
      setShowCompletion(true);
    }
  }, [allDone]);

  return (
    <View style={styles.container}>
      {/* Progress bar */}
      <View style={styles.progressBar}>
        <LinearGradient
          colors={[Colors.fire, Colors.ember]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.progressFill, { width: `${progressPct}%` }]}
        />
      </View>
      <Text style={styles.progressLabel}>
        {doneCount} of {total} steps completed
      </Text>

      {/* Step cards */}
      {sorted.map((step) => (
        <StepCard
          key={step.id}
          step={step}
          completed={completedIds.has(step.id)}
          onToggle={() => toggleStep(step.id)}
        />
      ))}

      {/* Completion overlay */}
      <CompletionOverlay
        visible={showCompletion}
        recipeTitle={recipeTitle}
        recipeEmoji={recipeEmoji}
        onDismiss={() => setShowCompletion(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 10,
  },
  progressBar: {
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.bg3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressLabel: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: Colors.muted,
    marginBottom: 6,
  },
  // Step cards
  card: {
    backgroundColor: Colors.bg3,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    position: 'relative',
    overflow: 'hidden',
  },
  cardCompleted: {
    borderColor: 'rgba(34,197,94,0.3)',
  },
  completedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(34,197,94,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedCheck: {
    fontSize: 40,
    color: Colors.forest,
    opacity: 0.15,
  },
  cardContent: {
    gap: 4,
  },
  stepNumber: {
    fontFamily: 'DMMono_400Regular',
    fontSize: 12,
    color: Colors.fire,
    letterSpacing: 1,
  },
  stepTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: Colors.cream,
  },
  stepTitleDone: {
    textDecorationLine: 'line-through',
    color: Colors.muted,
  },
  stepBody: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: 'rgba(245,240,232,0.7)',
    lineHeight: 20,
    marginTop: 2,
  },
  // Confetti overlay
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15,13,10,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 32,
    zIndex: 100,
  },
  confettiEmoji: {
    fontSize: 52,
  },
  confettiTitle: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 30,
    color: Colors.cream,
  },
  confettiSub: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 16,
    color: Colors.muted,
    textAlign: 'center',
  },
  shareCard: {
    backgroundColor: Colors.bg3,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
    marginTop: 12,
    width: '100%',
  },
  shareCardText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 15,
    color: Colors.cream,
    textAlign: 'center',
    lineHeight: 22,
  },
  confettiButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  shareBtn: {
    backgroundColor: Colors.fire,
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 22,
  },
  shareBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: '#fff',
  },
  doneBtn: {
    backgroundColor: Colors.bg3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 13,
    paddingHorizontal: 22,
  },
  doneBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: Colors.cream,
  },
});