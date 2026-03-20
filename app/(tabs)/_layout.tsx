// ============================================================
// ForkIt  Tab Bar Layout
// CRITICAL: Tab bar renders for guests. Create tab intercepts with AuthPromptSheet.
// ============================================================
import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Platform } from 'react-native';
import { Tabs, router } from 'expo-router';
import type { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/Colors';
import { useAuthStore } from '@/stores/authStore';
import { useAuthPromptStore } from '@/stores/authPromptStore';
import AuthPromptSheet from '@/components/AuthPromptSheet';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SHOW_LABELS = SCREEN_WIDTH > 375;

type TabConfig = { icon: string; label: string };
const TAB_CONFIG: Record<string, TabConfig> = {
  index:       { icon: '🔥', label: 'Swipe' },
  explore:     { icon: '🌍', label: 'Explore' },
  leaderboard: { icon: '🏆', label: 'Rank' },
  create:      { icon: '✨', label: 'Create' },
};

// ── Custom Create button that intercepts guests ─────────────
function CreateTabButton({ children, style }: BottomTabBarButtonProps) {
  const session = useAuthStore((s) => s.session);
  const showPrompt = useAuthPromptStore((s) => s.show);

  const handlePress = useCallback(() => {
    if (!session) {
      showPrompt('submit');
    } else {
      router.push('/(tabs)/create');
    }
  }, [session, showPrompt]);

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      style={[style as object, { flex: 1, alignItems: 'center', justifyContent: 'center' }]}
    >
      {children}
    </TouchableOpacity>
  );
}

// ── Tab bar background (BlurView on iOS, solid on Android) ──
function TabBarBackground() {
  if (Platform.OS === 'ios') {
    return (
      <BlurView
        intensity={30}
        tint="dark"
        style={StyleSheet.absoluteFill}
      />
    );
  }
  return <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(15,13,10,0.95)' }]} />;
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { isVisible, action, hide, onSuccess } = useAuthPromptStore();

  return (
    <>
      <Tabs
        screenOptions={({ route }) => {
          const cfg = TAB_CONFIG[route.name] ?? { icon: '●', label: route.name };
          return {
            headerShown: false,
            tabBarShowLabel: SHOW_LABELS,
            tabBarStyle: {
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: 60 + insets.bottom,
              borderTopWidth: 1,
              borderTopColor: Colors.border,
              backgroundColor: 'transparent',
              elevation: 0,
            },
            tabBarBackground: () => <TabBarBackground />,
            tabBarActiveTintColor: Colors.fire,
            tabBarInactiveTintColor: `${Colors.cream}59`,
            tabBarLabelStyle: {
              fontFamily: 'DMSans_500Medium',
              fontSize: 10,
              marginBottom: 4,
            },
            tabBarIcon: ({ focused }) => (
              <View style={styles.tabIconWrapper}>
                <Text style={[styles.tabIcon, { opacity: focused ? 1 : 0.55 }]}>{cfg.icon}</Text>
                {focused && <View style={styles.activeBar} />}
              </View>
            ),
          };
        }}
      >
        <Tabs.Screen name="index" options={{ title: TAB_CONFIG.index.label, tabBarAccessibilityLabel: 'Discover recipes' }} />
        <Tabs.Screen name="explore" options={{ title: TAB_CONFIG.explore.label, tabBarAccessibilityLabel: 'Explore countries' }} />
        <Tabs.Screen name="leaderboard" options={{ title: TAB_CONFIG.leaderboard.label, tabBarAccessibilityLabel: 'Leaderboard rankings' }} />
        <Tabs.Screen
          name="create"
          options={{
            title: TAB_CONFIG.create.label,
            tabBarAccessibilityLabel: 'Create new recipe',
            tabBarButton: (props) => <CreateTabButton {...props} />,
          }}
        />
      </Tabs>

      {/* Global AuthPromptSheet rendered above tabs so it overlays correctly */}
      <AuthPromptSheet
        action={action}
        isVisible={isVisible}
        onClose={hide}
        onSuccess={onSuccess ?? undefined}
      />
    </>
  );
}

const styles = StyleSheet.create({
  tabIconWrapper: { alignItems: 'center', gap: 2, position: 'relative' },
  tabIcon:        { fontSize: 20 },
  activeBar:      {
    position: 'absolute',
    bottom: -10,
    width: 24,
    height: 2,
    borderRadius: 1,
    backgroundColor: Colors.fire,
  },
});