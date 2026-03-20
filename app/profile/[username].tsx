// ============================================================
// ForkIt  Profile Screen
// Fetch profile, header, recipe grid, edit
// ============================================================
import { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  Share,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import ProfileHeader from '@/components/ProfileHeader';
import { SkeletonProfileGrid } from '@/components/ui/Skeleton';
import { Colors } from '@/constants/Colors';
import { getCuisineGradient } from '@/constants/Gradients';
import { useAuthStore } from '@/stores/authStore';
import { apiFetch } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import type { Profile, Recipe } from '@/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_GAP = 4;
const GRID_COLS = 3;
const CELL_SIZE = (SCREEN_WIDTH - GRID_GAP * (GRID_COLS + 1)) / GRID_COLS;

interface ProfileData {
  profile: Profile;
  recipes: Recipe[];
  followerCount: number;
  followingCount: number;
}

async function fetchProfile(username: string): Promise<ProfileData> {
  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single();

  if (profileErr || !profile) throw new Error('Profile not found');

  const { data: recipes } = await supabase
    .from('recipes')
    .select('*')
    .eq('author_id', profile.id)
    .eq('published', true)
    .order('created_at', { ascending: false });

  const { count: followerCount } = await supabase
    .from('follows')
    .select('*', { count: 'exact', head: true })
    .eq('following_id', profile.id);

  const { count: followingCount } = await supabase
    .from('follows')
    .select('*', { count: 'exact', head: true })
    .eq('follower_id', profile.id);

  return {
    profile: profile as Profile,
    recipes: (recipes ?? []) as Recipe[],
    followerCount: followerCount ?? 0,
    followingCount: followingCount ?? 0,
  };
}

// Recipe Grid Cell
function RecipeGridCell({ recipe }: { recipe: Recipe }) {
  const gradient = getCuisineGradient(recipe.country_code ?? '');
  return (
    <TouchableOpacity
      style={styles.gridCell}
      activeOpacity={0.85}
      onPress={() => router.push(('/recipe/' + recipe.id) as any)}
      accessibilityLabel={`${recipe.title} recipe`}
      accessibilityRole="button"
    >
      <LinearGradient
        colors={gradient as [string, string, ...string[]]}
        style={styles.gridCellGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.gridCellEmoji}>{recipe.emoji ?? ''}</Text>
        <Text style={styles.gridCellTitle} numberOfLines={2}>
          {recipe.title}
        </Text>
        {recipe.country_flag ? (
          <Text style={styles.gridCellFlag}>{recipe.country_flag}</Text>
        ) : null}
      </LinearGradient>
    </TouchableOpacity>
  );
}

// Edit Profile Sheet
function EditProfileForm({
  profile,
  onSave,
  onCancel,
}: {
  profile: Profile;
  onSave: () => void;
  onCancel: () => void;
}) {
  const [displayName, setDisplayName] = useState(profile.display_name ?? '');
  const [bio, setBio] = useState(profile.bio ?? '');
  const [country, setCountry] = useState(profile.country ?? '');
  const [instagram, setInstagram] = useState(profile.social_links?.instagram ?? '');
  const [tiktok, setTiktok] = useState(profile.social_links?.tiktok ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: displayName,
          bio,
          country: country || null,
          social_links: {
            ...profile.social_links,
            instagram: instagram || undefined,
            tiktok: tiktok || undefined,
          },
        })
        .eq('id', profile.id);
      if (error) throw error;
      onSave();
    } catch {
      Alert.alert('Error', 'Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarPick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets[0]) return;

    try {
      const asset = result.assets[0];
      const formData = new FormData();
      formData.append('file', {
        uri: asset.uri,
        name: 'avatar.jpg',
        type: 'image/jpeg',
      } as any);

      const res = await apiFetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'multipart/form-data' },
        body: formData,
      });

      if (res.ok) {
        const { url } = await res.json();
        await supabase
          .from('profiles')
          .update({ avatar_url: url })
          .eq('id', profile.id);
      }
    } catch {
      Alert.alert('Error', 'Could not upload avatar');
    }
  };

  return (
    <ScrollView style={styles.editForm} showsVerticalScrollIndicator={false}>
      <Text style={styles.editTitle}>Edit Profile</Text>

      <TouchableOpacity
        style={styles.avatarUploadBtn}
        onPress={handleAvatarPick}
        activeOpacity={0.85}
      >
        <Text style={styles.avatarUploadText}> Change Avatar</Text>
      </TouchableOpacity>

      <Text style={styles.fieldLabel}>Display Name</Text>
      <TextInput
        style={styles.input}
        value={displayName}
        onChangeText={setDisplayName}
        placeholder="Your display name"
        placeholderTextColor={Colors.muted}
      />

      <Text style={styles.fieldLabel}>Bio</Text>
      <TextInput
        style={[styles.input, styles.inputMulti]}
        value={bio}
        onChangeText={setBio}
        placeholder="Tell people about you..."
        placeholderTextColor={Colors.muted}
        multiline
      />

      <Text style={styles.fieldLabel}>Country Code</Text>
      <TextInput
        style={styles.input}
        value={country}
        onChangeText={setCountry}
        placeholder="e.g. PH, US, JP"
        placeholderTextColor={Colors.muted}
        autoCapitalize="characters"
        maxLength={2}
      />

      <Text style={styles.fieldLabel}>Instagram URL</Text>
      <TextInput
        style={styles.input}
        value={instagram}
        onChangeText={setInstagram}
        placeholder="https://instagram.com/you"
        placeholderTextColor={Colors.muted}
        autoCapitalize="none"
      />

      <Text style={styles.fieldLabel}>TikTok URL</Text>
      <TextInput
        style={styles.input}
        value={tiktok}
        onChangeText={setTiktok}
        placeholder="https://tiktok.com/@you"
        placeholderTextColor={Colors.muted}
        autoCapitalize="none"
      />

      <View style={styles.editActions}>
        <TouchableOpacity
          style={styles.editSaveBtn}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.85}
        >
          <Text style={styles.editSaveBtnText}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.editCancelBtn}
          onPress={onCancel}
          activeOpacity={0.85}
        >
          <Text style={styles.editCancelBtnText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// Main Profile Screen
export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { username } = useLocalSearchParams<{ username: string }>();
  const user = useAuthStore((s) => s.user);
  const [isEditing, setIsEditing] = useState(false);

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['profile', username],
    queryFn: () => fetchProfile(username ?? ''),
    enabled: !!username,
    staleTime: 1000 * 60 * 5,
  });

  const isOwnProfile = !!user && !!data && user.id === data.profile.id;

  const handleShare = async () => {
    const url = `https://forkit-ashy.vercel.app/profile/${username}`;
    try {
      await Share.share({ message: `Check out @${username} on ForkIt! ${url}` });
    } catch {}
  };

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ title: username ?? '', headerShown: false }} />
        <View style={[styles.screen, styles.center]}>
          <SkeletonProfileGrid count={6} />
        </View>
      </>
    );
  }

  if (error || !data) {
    return (
      <>
        <Stack.Screen options={{ title: 'Error', headerShown: false }} />
        <View style={[styles.screen, styles.center]}>
          <Text style={styles.errorEmoji}></Text>
          <Text style={styles.errorText}>Profile not found</Text>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtnCenter}
          >
            <Text style={styles.backBtnCenterText}> Go Back</Text>
          </TouchableOpacity>
        </View>
      </>
    );
  }

  if (isEditing) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <Stack.Screen options={{ title: 'Edit Profile', headerShown: false }} />
        <EditProfileForm
          profile={data.profile}
          onSave={() => {
            setIsEditing(false);
            refetch();
          }}
          onCancel={() => setIsEditing(false)}
        />
      </View>
    );
  }

  const communityRecipes = data.recipes.filter(
    (r) => r.source === 'community' || data.profile.username === 'forkit_curated'
  );

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{ title: data.profile.display_name || username || '', headerShown: false }}
      />

      {/* Top nav bar */}
      <View style={[styles.topNav, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.navBtn}
          onPress={() => router.back()}
          activeOpacity={0.8}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Text style={styles.navBtnText}></Text>
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>
          @{username}
        </Text>
        <TouchableOpacity
          style={styles.navBtn}
          onPress={handleShare}
          activeOpacity={0.8}
          accessibilityLabel="Share profile"
          accessibilityRole="button"
        >
          <Text style={styles.navBtnText}></Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <FlashList
        data={communityRecipes}
        renderItem={({ item }) => <RecipeGridCell recipe={item} />}
        keyExtractor={(item) => item.id}
        numColumns={GRID_COLS}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.gridContent}
        ListHeaderComponent={
          <ProfileHeader
            profile={data.profile}
            followerCount={data.followerCount}
            followingCount={data.followingCount}
            isOwnProfile={isOwnProfile}
            onEditPress={() => setIsEditing(true)}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyRecipes}>
            <Text style={styles.emptyEmoji}></Text>
            <Text style={styles.emptyText}>No recipes yet</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  navBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.bg3,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  navBtnText: {
    fontSize: 16,
    color: Colors.cream,
  },
  navTitle: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 15,
    color: Colors.cream,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  gridContent: {
    paddingHorizontal: GRID_GAP,
    paddingBottom: 40,
  },
  gridCell: {
    width: CELL_SIZE,
    height: CELL_SIZE + 10,
    margin: GRID_GAP / 2,
  },
  gridCellGradient: {
    flex: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    gap: 2,
  },
  gridCellEmoji: {
    fontSize: 28,
  },
  gridCellTitle: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 11,
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  gridCellFlag: {
    fontSize: 12,
  },
  emptyRecipes: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 40,
  },
  emptyText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: Colors.muted,
  },
  errorEmoji: {
    fontSize: 48,
  },
  errorText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 16,
    color: Colors.muted,
  },
  backBtnCenter: {
    marginTop: 12,
    backgroundColor: Colors.bg3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  backBtnCenterText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: Colors.cream,
  },
  editForm: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  editTitle: {
    fontFamily: 'PlayfairDisplay_900Black',
    fontSize: 24,
    color: Colors.cream,
    marginBottom: 20,
  },
  avatarUploadBtn: {
    alignSelf: 'center',
    backgroundColor: Colors.bg3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  avatarUploadText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: Colors.cream,
  },
  fieldLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 12,
    color: Colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 6,
    marginTop: 14,
  },
  input: {
    backgroundColor: Colors.bg3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: Colors.cream,
  },
  inputMulti: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  editActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 24,
    marginBottom: 40,
  },
  editSaveBtn: {
    flex: 1,
    backgroundColor: Colors.fire,
    borderRadius: 12,
    paddingVertical: 14,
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
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 14,
    alignItems: 'center',
  },
  editCancelBtnText: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: Colors.muted,
  },
});