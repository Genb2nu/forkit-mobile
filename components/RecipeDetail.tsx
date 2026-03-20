// ============================================================
// ForkIt  RecipeDetail
// Full recipe view: hero, action bar, creator/curated, description,
// video, tab selector (ingredients/steps), edit mode
// ============================================================
import { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Dimensions,
  Share,
  Alert,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import * as Sharing from 'expo-sharing';
import * as Haptics from '@/lib/haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '@/constants/Colors';
import { getCuisineGradient } from '@/constants/Gradients';
import CuratedBadge from '@/components/CuratedBadge';
import VideoPlayer from '@/components/VideoPlayer';
import IngredientList from '@/components/IngredientList';
import StepsList from '@/components/StepsList';
import { useVote } from '@/hooks/useVote';
import { useSave } from '@/hooks/useSave';
import { useFollow } from '@/hooks/useFollow';
import { useAuthStore } from '@/stores/authStore';
import { apiFetch } from '@/lib/api';
import type { Recipe } from '@/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = 320;
const TAB_WIDTH = (SCREEN_WIDTH - 40) / 2;

interface RecipeDetailProps {
  recipe: Recipe;
}

type TabKey = 'ingredients' | 'steps';

export default function RecipeDetail({ recipe }: RecipeDetailProps) {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const session = useAuthStore((s) => s.session);

  //  Tab state 
  const [activeTab, setActiveTab] = useState<TabKey>('ingredients');
  const tabIndicatorX = useSharedValue(0);

  const switchTab = (tab: TabKey) => {
    setActiveTab(tab);
    tabIndicatorX.value = withTiming(tab === 'ingredients' ? 0 : TAB_WIDTH, {
      duration: 250,
    });
  };

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tabIndicatorX.value }],
  }));

  //  Hooks 
  const { voted, count: voteCount, toggle: toggleVote } = useVote(
    recipe.id,
    false,
    recipe.total_votes
  );
  const { isSaved, toggle: toggleSave } = useSave(recipe.id, false);
  const { following, toggle: toggleFollow } = useFollow(
    recipe.author?.username ?? '',
    false
  );

  //  Edit mode 
  const canEdit =
    recipe.source === 'community' &&
    !!user &&
    user.id === recipe.author_id;
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(recipe.title);
  const [editDescription, setEditDescription] = useState(
    recipe.description ?? ''
  );

  const startEdit = useCallback(() => {
    setEditTitle(recipe.title);
    setEditDescription(recipe.description ?? '');
    setIsEditing(true);
  }, [recipe]);

  const cancelEdit = useCallback(() => {
    setIsEditing(false);
  }, []);

  const saveEdit = useCallback(async () => {
    try {
      const res = await apiFetch(`/api/recipes/${recipe.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editTitle,
          description: editDescription,
        }),
      });
      if (!res.ok) throw new Error('save failed');
      setIsEditing(false);
    } catch {
      Alert.alert('Error', 'Could not save changes. Please try again.');
    }
  }, [recipe.id, editTitle, editDescription]);

  //  Share 
  const handleShare = async () => {
    const url = `https://forkit-ashy.vercel.app/recipe/${recipe.id}`;
    try {
      await Share.share({ message: `${recipe.emoji} ${recipe.title}  ${url}` });
    } catch {}
  };

  //  Gradient 
  const gradientColors = getCuisineGradient(recipe.country_code ?? '');

  //  Chips data 
  const chips: string[] = [];
  if (recipe.country_flag && recipe.country_name)
    chips.push(`${recipe.country_flag} ${recipe.country_name}`);
  if (recipe.time_minutes) chips.push(` ${recipe.time_minutes}min`);
  if (recipe.servings) chips.push(` ${recipe.servings} servings`);
  if (recipe.difficulty) chips.push(` ${recipe.difficulty}`);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
      showsVerticalScrollIndicator={false}
    >
      {/*  HERO  */}
      <View style={styles.hero}>
        <LinearGradient
          colors={gradientColors as [string, string, ...string[]]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
        />
        <LinearGradient
          colors={['transparent', Colors.bg]}
          style={styles.heroBottomOverlay}
          pointerEvents="none"
        />

        {/* Nav row: back + share + bookmark */}
        <View style={[styles.navRow, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity
            style={styles.navBtn}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.navBtnText}></Text>
          </TouchableOpacity>

          <View style={styles.navRight}>
            <TouchableOpacity
              style={styles.navBtn}
              onPress={() => {
                Haptics.selectionAsync();
                toggleSave();
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.navBtnText}>{isSaved ? '' : ''}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.navBtn}
              onPress={handleShare}
              activeOpacity={0.8}
            >
              <Text style={styles.navBtnText}></Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Emoji + Title */}
        <View style={styles.heroCenter}>
          <Text style={styles.heroEmoji}>{recipe.emoji ?? ''}</Text>
          {isEditing ? (
            <TextInput
              style={[styles.heroTitle, styles.editInput]}
              value={editTitle}
              onChangeText={setEditTitle}
              multiline
            />
          ) : (
            <Text style={styles.heroTitle}>{recipe.title}</Text>
          )}
        </View>

        {/* Chips row */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
          style={styles.chipsScroll}
        >
          {chips.map((chip, i) => (
            <View key={i} style={styles.chip}>
              <Text style={styles.chipText}>{chip}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/*  ACTION BAR  */}
      <View style={styles.actionBar}>
        <TouchableOpacity
          style={[styles.actionBtn, voted && styles.actionBtnActive]}
          onPress={toggleVote}
          activeOpacity={0.8}
        >
          <Text style={styles.actionBtnText}>
            {voted ? '' : ''} {voteCount}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, isSaved && styles.actionBtnActive]}
          onPress={() => {
            Haptics.selectionAsync();
            toggleSave();
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.actionBtnText}>
            {isSaved ? ' Saved' : ' Save'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionBtn}
          onPress={handleShare}
          activeOpacity={0.8}
        >
          <Text style={styles.actionBtnText}> Share</Text>
        </TouchableOpacity>
      </View>

      {/*  CURATED / CREATOR BAR  */}
      {recipe.source === 'curated' ? (
        <View style={styles.curatedBar}>
          <CuratedBadge />
          <Text style={styles.curatedSubtext}>
            Hand-picked by the ForkIt team
          </Text>
        </View>
      ) : recipe.author ? (
        <View style={styles.creatorBar}>
          <TouchableOpacity
            style={styles.creatorLeft}
            onPress={() =>
              router.push(('/profile/' + recipe.author!.username) as any)
            }
            activeOpacity={0.8}
          >
            <View style={styles.creatorAvatar}>
              <Text style={styles.creatorInitial}>
                {(recipe.author.username ?? '?').slice(0, 1).toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={styles.creatorName}>
                {recipe.author.display_name ?? recipe.author.username}
              </Text>
              <Text style={styles.creatorUsername}>
                @{recipe.author.username}   {recipe.author.total_votes}
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.followBtn,
              following && styles.followBtnActive,
            ]}
            onPress={toggleFollow}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.followBtnText,
                following && styles.followBtnTextActive,
              ]}
            >
              {following ? 'Following' : 'Follow'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/*  EDIT BUTTON (owner only)  */}
      {canEdit && !isEditing && (
        <TouchableOpacity
          style={styles.editButton}
          onPress={startEdit}
          activeOpacity={0.8}
        >
          <Text style={styles.editButtonText}> Edit Recipe</Text>
        </TouchableOpacity>
      )}
      {isEditing && (
        <View style={styles.editActions}>
          <TouchableOpacity
            style={styles.editSaveBtn}
            onPress={saveEdit}
            activeOpacity={0.85}
          >
            <Text style={styles.editSaveBtnText}>Save Changes</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.editCancelBtn}
            onPress={cancelEdit}
            activeOpacity={0.85}
          >
            <Text style={styles.editCancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      {/*  DESCRIPTION  */}
      {(recipe.description || isEditing) ? (
        <View style={styles.section}>
          {isEditing ? (
            <TextInput
              style={[styles.description, styles.editInput]}
              value={editDescription}
              onChangeText={setEditDescription}
              multiline
              placeholder="Add a description..."
              placeholderTextColor={Colors.muted}
            />
          ) : (
            <Text style={styles.description}>{recipe.description}</Text>
          )}
        </View>
      ) : null}

      {/*  VIDEO  */}
      {recipe.video_url ? (
        <VideoPlayer
          videoUrl={recipe.video_url}
          videoNote={recipe.video_note}
        />
      ) : null}

      {/*  TAB SELECTOR  */}
      <View style={styles.tabBar}>
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={styles.tab}
            onPress={() => switchTab('ingredients')}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'ingredients' && styles.tabTextActive,
              ]}
            >
              Ingredients
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tab}
            onPress={() => switchTab('steps')}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'steps' && styles.tabTextActive,
              ]}
            >
              Steps
            </Text>
          </TouchableOpacity>
        </View>
        <Animated.View style={[styles.tabIndicator, indicatorStyle]} />
      </View>

      {/*  TAB CONTENT  */}
      {activeTab === 'ingredients' ? (
        <IngredientList
          ingredients={recipe.ingredients ?? []}
          baseServings={recipe.servings ?? 4}
        />
      ) : (
        <StepsList
          steps={recipe.steps ?? []}
          recipeTitle={recipe.title}
          recipeEmoji={recipe.emoji ?? ''}
        />
      )}
    </ScrollView>
  );
}

// 
// Styles
// 
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },

  // Hero 
  hero: {
    height: HERO_HEIGHT,
    justifyContent: 'flex-end',
    position: 'relative',
  },
  heroBottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '55%',
  },
  navRow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    zIndex: 10,
  },
  navRight: {
    flexDirection: 'row',
    gap: 8,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  navBtnText: {
    fontSize: 18,
    color: '#fff',
  },
  heroCenter: {
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 6,
    marginBottom: 12,
  },
  heroEmoji: {
    fontSize: 52,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  heroTitle: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 26,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 32,
  },
  chipsScroll: {
    marginBottom: 12,
  },
  chipsRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  chipText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 12,
    color: '#fff',
  },

  // Action bar 
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg3,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionBtnActive: {
    borderColor: 'rgba(249,115,22,0.35)',
    backgroundColor: 'rgba(249,115,22,0.08)',
  },
  actionBtnText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: Colors.cream,
  },

  // Curated bar 
  curatedBar: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  curatedSubtext: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: Colors.muted,
  },

  // Creator bar 
  creatorBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  creatorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  creatorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.fire,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorInitial: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 16,
    color: '#fff',
  },
  creatorName: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: Colors.cream,
  },
  creatorUsername: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 12,
    color: Colors.muted,
  },
  followBtn: {
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.fire,
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  followBtnActive: {
    backgroundColor: Colors.fire,
  },
  followBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: Colors.fire,
  },
  followBtnTextActive: {
    color: '#fff',
  },

  // Edit 
  editButton: {
    marginHorizontal: 20,
    marginTop: 10,
    backgroundColor: Colors.bg3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 10,
    alignItems: 'center',
  },
  editButtonText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: Colors.cream,
  },
  editActions: {
    flexDirection: 'row',
    gap: 10,
    marginHorizontal: 20,
    marginTop: 10,
  },
  editSaveBtn: {
    flex: 1,
    backgroundColor: Colors.fire,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  editSaveBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: '#fff',
  },
  editCancelBtn: {
    flex: 1,
    backgroundColor: Colors.bg3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 12,
    alignItems: 'center',
  },
  editCancelBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: Colors.muted,
  },
  editInput: {
    borderWidth: 1,
    borderColor: Colors.fire,
    borderRadius: 8,
    padding: 10,
    color: Colors.cream,
    fontFamily: 'DMSans_400Regular',
    backgroundColor: 'rgba(249,115,22,0.05)',
  },

  // Description 
  section: {
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  description: {
    fontFamily: 'PlayfairDisplay_700Bold_Italic',
    fontSize: 16,
    color: 'rgba(245,240,232,0.7)',
    lineHeight: 24,
    fontStyle: 'italic',
  },

  // Tab selector 
  tabBar: {
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 4,
  },
  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: Colors.muted,
  },
  tabTextActive: {
    color: Colors.fire,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    height: 2.5,
    width: TAB_WIDTH,
    backgroundColor: Colors.fire,
    borderRadius: 2,
  },
});