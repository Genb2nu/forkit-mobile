// ============================================================
// ForkIt  Create Recipe Screen (auth required)
// Scrollable form: Photo, Basics, Description, Ingredients,
// Steps, Video, Submit
// ============================================================
import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from '@/lib/haptics';
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
} from 'react-native-draggable-flatlist';
import { WebView } from 'react-native-webview';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';
import AppHeader from '@/components/AppHeader';
import ImagePickerButton from '@/components/ImagePickerButton';
import EmojiPicker from '@/components/EmojiPicker';
import CountrySelector, { type CountryOption } from '@/components/CountrySelector';
import { CreateRecipeSchema } from '@/lib/validation';
import { detectVideoType, buildEmbedUrl } from '@/lib/video';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';

const SCREEN_W = Dimensions.get('window').width;
const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;

//  Ingredient row type 
interface IngredientRow {
  key: string;
  text: string;
}

//  Step row type 
interface StepRow {
  key: string;
  title: string;
  body: string;
}

export default function CreateScreen() {
  const insets = useSafeAreaInsets();
  const session = useAuthStore((s) => s.session);
  const scrollRef = useRef<ScrollView>(null);

  //  Form state 
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState('');
  const [country, setCountry] = useState<CountryOption | null>(null);
  const [difficulty, setDifficulty] = useState<typeof DIFFICULTIES[number]>('easy');
  const [cookTime, setCookTime] = useState('');
  const [servings, setServings] = useState(2);
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState<IngredientRow[]>([
    { key: '1', text: '' },
    { key: '2', text: '' },
  ]);
  const [steps, setSteps] = useState<StepRow[]>([
    { key: '1', title: '', body: '' },
    { key: '2', title: '', body: '' },
  ]);
  const [videoUrl, setVideoUrl] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  //  Guest guard 
  if (!session) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <AppHeader />
        <View style={styles.guestCenter}>
          <Text style={styles.guestEmoji}></Text>
          <Text style={styles.guestTitle}>Sign in to create</Text>
          <Text style={styles.guestSub}>Share your recipes with the world!</Text>
          <TouchableOpacity
            onPress={() => router.push('/(auth)/login')}
            style={styles.guestBtn}
          >
            <Text style={styles.guestBtnText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  //  Ingredient helpers 
  const addIngredient = () => {
    setIngredients((prev) => [
      ...prev,
      { key: String(Date.now()), text: '' },
    ]);
  };

  const updateIngredient = (key: string, text: string) => {
    setIngredients((prev) =>
      prev.map((i) => (i.key === key ? { ...i, text } : i)),
    );
  };

  const removeIngredient = (key: string) => {
    setIngredients((prev) => {
      if (prev.length <= 2) return prev;
      return prev.filter((i) => i.key !== key);
    });
  };

  //  Step helpers 
  const addStep = () => {
    setSteps((prev) => [
      ...prev,
      { key: String(Date.now()), title: '', body: '' },
    ]);
  };

  const updateStep = (key: string, field: 'title' | 'body', value: string) => {
    setSteps((prev) =>
      prev.map((s) => (s.key === key ? { ...s, [field]: value } : s)),
    );
  };

  const removeStep = (key: string) => {
    setSteps((prev) => {
      if (prev.length <= 2) return prev;
      return prev.filter((s) => s.key !== key);
    });
  };

  //  Submit 
  const handleSubmit = async () => {
    setErrors({});

    const payload = {
      title: title.trim(),
      description: description.trim(),
      emoji: emoji || '\uD83C\uDF5C',
      countryCode: country?.code ?? '',
      countryName: country?.name ?? '',
      countryFlag: country?.flag ?? '',
      difficulty,
      timeMinutes: parseInt(cookTime, 10) || 0,
      servings,
      videoUrl: videoUrl.trim() || undefined,
      imageUrl: imageUrl ?? undefined,
      ingredients: ingredients
        .filter((i) => i.text.trim())
        .map((i, idx) => ({ text: i.text.trim(), sort_order: idx + 1 })),
      steps: steps
        .filter((s) => s.title.trim() || s.body.trim())
        .map((s, idx) => ({
          step_number: idx + 1,
          title: s.title.trim(),
          body: s.body.trim(),
        })),
    };

    const parsed = CreateRecipeSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const path = issue.path.join('.');
        if (!fieldErrors[path]) fieldErrors[path] = issue.message;
      }
      setErrors(fieldErrors);
      Alert.alert('Fix errors', parsed.error.issues[0]?.message ?? 'Invalid input');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch('/api/recipes', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? 'Failed to publish');
      }

      const { id } = await res.json();

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('\uD83D\uDE80 Your recipe is live!', undefined, [
        { text: 'View', onPress: () => router.replace(`/recipe/${id}`) },
      ]);
    } catch (e: unknown) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Try again');
    } finally {
      setSubmitting(false);
    }
  };

  //  Video badge 
  const videoType = videoUrl ? detectVideoType(videoUrl) : null;
  const videoBadge = videoType === 'youtube'
    ? '\u25B6 YouTube'
    : videoType === 'facebook'
    ? '\uD83D\uDC64 Facebook'
    : videoUrl.trim()
    ? '\u26A0 Invalid'
    : null;

  //  Render ingredient for DraggableFlatList 
  const renderIngredient = useCallback(
    ({ item, drag, isActive }: RenderItemParams<IngredientRow>) => (
      <ScaleDecorator>
        <View style={[styles.ingRow, isActive && styles.ingRowActive]}>
          <TouchableOpacity onLongPress={drag} style={styles.dragHandle}>
            <Text style={styles.dragIcon}>{'\u2630'}</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.ingInput}
            placeholder="e.g. 2 cups flour"
            placeholderTextColor={Colors.muted}
            value={item.text}
            onChangeText={(t) => updateIngredient(item.key, t)}
          />
          {ingredients.length > 2 && (
            <TouchableOpacity onPress={() => removeIngredient(item.key)}>
              <Text style={styles.deleteIcon}>{'\u00D7'}</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScaleDecorator>
    ),
    [ingredients.length],
  );

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <AppHeader />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/*  Title  */}
          <Text style={styles.screenTitle}>{'\u2728'} Create Recipe</Text>

          {/*  SECTION 1: Photo  */}
          <Text style={styles.sectionLabel}>Photo</Text>
          <ImagePickerButton imageUrl={imageUrl} onImageUploaded={setImageUrl} />

          {/*  SECTION 2: Basics  */}
          <Text style={styles.sectionLabel}>Basics</Text>

          <Text style={styles.fieldLabel}>Recipe name</Text>
          <TextInput
            style={styles.titleInput}
            placeholder="e.g. Sinigang na Baboy"
            placeholderTextColor={Colors.muted}
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />
          {errors['title'] && <Text style={styles.error}>{errors['title']}</Text>}

          <Text style={styles.fieldLabel}>Emoji</Text>
          <EmojiPicker selected={emoji} onSelect={setEmoji} />

          <Text style={styles.fieldLabel}>Country</Text>
          <CountrySelector selected={country} onSelect={setCountry} />
          {errors['countryCode'] && <Text style={styles.error}>{errors['countryCode']}</Text>}

          <Text style={styles.fieldLabel}>Difficulty</Text>
          <View style={styles.segmented}>
            {DIFFICULTIES.map((d) => (
              <TouchableOpacity
                key={d}
                onPress={() => setDifficulty(d)}
                style={[
                  styles.segBtn,
                  difficulty === d && styles.segBtnActive,
                ]}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.segText,
                    difficulty === d && styles.segTextActive,
                  ]}
                >
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.row}>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Cook time</Text>
              <View style={styles.timeRow}>
                <TextInput
                  style={[styles.input, styles.flex]}
                  placeholder="30"
                  placeholderTextColor={Colors.muted}
                  keyboardType="number-pad"
                  value={cookTime}
                  onChangeText={setCookTime}
                  maxLength={4}
                />
                <Text style={styles.unitLabel}>min</Text>
              </View>
              {errors['timeMinutes'] && <Text style={styles.error}>{errors['timeMinutes']}</Text>}
            </View>
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>Servings</Text>
              <View style={styles.stepper}>
                <TouchableOpacity
                  onPress={() => setServings(Math.max(1, servings - 1))}
                  style={styles.stepBtn}
                >
                  <Text style={styles.stepBtnText}>{'\u2212'}</Text>
                </TouchableOpacity>
                <Text style={styles.stepValue}>{servings}</Text>
                <TouchableOpacity
                  onPress={() => setServings(Math.min(20, servings + 1))}
                  style={styles.stepBtn}
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/*  SECTION 3: Description  */}
          <Text style={styles.sectionLabel}>Description</Text>
          <View>
            <TextInput
              style={styles.textArea}
              placeholder="Tell us about your recipe..."
              placeholderTextColor={Colors.muted}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              maxLength={500}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>{description.length}/500</Text>
          </View>
          {errors['description'] && <Text style={styles.error}>{errors['description']}</Text>}

          {/*  SECTION 4: Ingredients (draggable)  */}
          <Text style={styles.sectionLabel}>Ingredients</Text>
          {errors['ingredients'] && <Text style={styles.error}>{errors['ingredients']}</Text>}
          <DraggableFlatList
            data={ingredients}
            keyExtractor={(item) => item.key}
            renderItem={renderIngredient}
            onDragEnd={({ data }) => setIngredients(data)}
            scrollEnabled={false}
            containerStyle={styles.dragContainer}
          />
          <TouchableOpacity onPress={addIngredient} style={styles.addBtn} activeOpacity={0.8}>
            <Text style={styles.addBtnText}>{'\uFF0B'} Add Ingredient</Text>
          </TouchableOpacity>

          {/*  SECTION 5: Steps  */}
          <Text style={styles.sectionLabel}>Steps</Text>
          {errors['steps'] && <Text style={styles.error}>{errors['steps']}</Text>}
          {steps.map((step, idx) => (
            <View key={step.key} style={styles.stepCard}>
              <View style={styles.stepHeader}>
                <Text style={styles.stepNumber}>Step {idx + 1}</Text>
                {steps.length > 2 && (
                  <TouchableOpacity onPress={() => removeStep(step.key)}>
                    <Text style={styles.deleteIcon}>{'\u00D7'}</Text>
                  </TouchableOpacity>
                )}
              </View>
              <TextInput
                style={styles.stepTitleInput}
                placeholder="Step title (e.g. Prep the broth)"
                placeholderTextColor={Colors.muted}
                value={step.title}
                onChangeText={(t) => updateStep(step.key, 'title', t)}
                maxLength={100}
              />
              <TextInput
                style={styles.stepBodyInput}
                placeholder="Instructions..."
                placeholderTextColor={Colors.muted}
                value={step.body}
                onChangeText={(t) => updateStep(step.key, 'body', t)}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                maxLength={2000}
              />
            </View>
          ))}
          <TouchableOpacity onPress={addStep} style={styles.addBtn} activeOpacity={0.8}>
            <Text style={styles.addBtnText}>{'\uFF0B'} Add Step</Text>
          </TouchableOpacity>

          {/*  SECTION 6: Video (optional)  */}
          <Text style={styles.sectionLabel}>Video (optional)</Text>
          <View style={styles.videoInputRow}>
            <TextInput
              style={[styles.input, styles.monoInput, styles.flex]}
              placeholder="https://youtube.com/watch?v=..."
              placeholderTextColor={Colors.muted}
              value={videoUrl}
              onChangeText={setVideoUrl}
              autoCapitalize="none"
              keyboardType="url"
            />
            {videoBadge && (
              <View style={[
                styles.videoBadge,
                videoType ? styles.videoBadgeValid : styles.videoBadgeInvalid,
              ]}>
                <Text style={styles.videoBadgeText}>{videoBadge}</Text>
              </View>
            )}
          </View>
          {videoType && videoUrl.trim() && (
            <View style={styles.videoPreview}>
              <WebView
                source={{ uri: buildEmbedUrl(videoUrl.trim()) }}
                style={styles.webview}
                scrollEnabled={false}
                allowsInlineMediaPlayback
              />
            </View>
          )}

          {/*  Submit  */}
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.85}
            style={styles.submitWrapper}
          >
            <LinearGradient
              colors={[Colors.fire, Colors.ember]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitBtn}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitText}>{'\uD83D\uDE80'} Publish Recipe</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <View style={{ height: 100 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

//  Styles 
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  flex: { flex: 1 },
  scroll: { paddingHorizontal: Spacing.md, paddingTop: Spacing.md },
  screenTitle: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 28,
    color: Colors.cream,
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 18,
    color: Colors.cream,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  fieldLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: Colors.muted,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  titleInput: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 20,
    color: Colors.cream,
    backgroundColor: Colors.bg2,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  input: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: Colors.cream,
    backgroundColor: Colors.bg2,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  monoInput: { fontFamily: 'DMMono_400Regular', fontSize: 13 },
  textArea: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: Colors.cream,
    backgroundColor: Colors.bg2,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 90,
  },
  charCount: {
    fontFamily: 'DMMono_400Regular',
    fontSize: 11,
    color: Colors.muted,
    textAlign: 'right',
    marginTop: 4,
  },
  error: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: Colors.ember,
    marginTop: 2,
  },

  // Segmented control
  segmented: {
    flexDirection: 'row',
    backgroundColor: Colors.bg2,
    borderRadius: 10,
    padding: 3,
    gap: 3,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  segBtnActive: { backgroundColor: Colors.fire },
  segText: { fontFamily: 'DMSans_500Medium', fontSize: 14, color: Colors.muted },
  segTextActive: { color: '#fff' },

  // Row / half fields
  row: { flexDirection: 'row', gap: Spacing.md },
  halfField: { flex: 1 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  unitLabel: { fontFamily: 'DMSans_500Medium', fontSize: 14, color: Colors.muted },

  // Stepper
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  stepBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { fontFamily: 'DMSans_600SemiBold', fontSize: 20, color: Colors.fire },
  stepValue: {
    fontFamily: 'DMMono_400Regular',
    fontSize: 18,
    color: Colors.cream,
    flex: 1,
    textAlign: 'center',
  },

  // Ingredients
  dragContainer: { gap: 6 },
  ingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.bg2,
    borderRadius: 10,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ingRowActive: { borderColor: Colors.fire, backgroundColor: Colors.bg3 },
  dragHandle: { padding: 4 },
  dragIcon: { fontSize: 16, color: Colors.muted },
  ingInput: {
    flex: 1,
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: Colors.cream,
    paddingVertical: 8,
  },
  deleteIcon: { fontSize: 22, color: Colors.ember, paddingHorizontal: 4 },

  // Steps
  stepCard: {
    backgroundColor: Colors.bg2,
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stepHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  stepNumber: {
    fontFamily: 'DMMono_400Regular',
    fontSize: 13,
    color: Colors.fire,
  },
  stepTitleInput: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: Colors.cream,
    backgroundColor: Colors.bg3,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  stepBodyInput: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: Colors.cream,
    backgroundColor: Colors.bg3,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    minHeight: 70,
  },

  // Add button
  addBtn: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.fire,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  addBtnText: { fontFamily: 'DMSans_600SemiBold', fontSize: 14, color: Colors.fire },

  // Video
  videoInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  videoBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  videoBadgeValid: { backgroundColor: `${Colors.fire}33` },
  videoBadgeInvalid: { backgroundColor: `${Colors.ember}33` },
  videoBadgeText: { fontFamily: 'DMMono_400Regular', fontSize: 11, color: Colors.cream },
  videoPreview: {
    marginTop: Spacing.sm,
    borderRadius: 12,
    overflow: 'hidden',
    aspectRatio: 16 / 9,
    backgroundColor: Colors.bg2,
  },
  webview: { flex: 1, backgroundColor: 'transparent' },

  // Submit
  submitWrapper: { marginTop: Spacing.xl },
  submitBtn: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 18,
    color: '#fff',
  },

  // Guest state
  guestCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  guestEmoji: { fontSize: 48 },
  guestTitle: { fontFamily: 'PlayfairDisplay_900Black', fontSize: 24, color: Colors.cream },
  guestSub: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: Colors.muted },
  guestBtn: {
    backgroundColor: Colors.fire,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 32,
    marginTop: Spacing.md,
  },
  guestBtnText: { fontFamily: 'DMSans_600SemiBold', fontSize: 15, color: '#fff' },
});