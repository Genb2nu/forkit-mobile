// ============================================================
// ForkIt  useUser Hook
// Listens to Supabase auth state, fetches profile, updates store
// Also: registers push token, sets up notification handlers
// ============================================================
import { useEffect, useRef } from 'react';
import { Platform, Alert } from 'react-native';
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as Constants from 'expo-constants';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';

// Foreground: show custom in-app toast (not system notification)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: false,
    shouldShowList: false,
  }),
});

export function useUser() {
  const { user, session, isLoading, setUser, setSession, setLoading, clear } =
    useAuthStore();
  const notifListenerRef = useRef<Notifications.EventSubscription | null>(null);
  const responseListenerRef = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    // Initial session load
    supabase.auth.getSession().then(async ({ data: { session: s } }) => {
      setSession(s);
      if (s?.user) {
        await fetchProfile(s.user.id);
        await registerPushToken(s.user.id);
      }
      setLoading(false);
    });

    // Subscribe to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, s) => {
      setSession(s);
      if (s?.user) {
        await fetchProfile(s.user.id);
        await registerPushToken(s.user.id);
      } else {
        clear();
      }
      setLoading(false);
    });

    // Foreground notification  show alert toast
    notifListenerRef.current = Notifications.addNotificationReceivedListener(
      (notification) => {
        const { title, body } = notification.request.content;
        if (title || body) {
          Alert.alert(title ?? 'ForkIt', body ?? '');
        }
      },
    );

    // Background/killed tap  navigate
    responseListenerRef.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data as {
          screen?: string;
          recipeId?: string;
          username?: string;
        };
        if (data?.screen === 'recipe' && data.recipeId) {
          router.push(`/recipe/${data.recipeId}`);
        } else if (data?.screen === 'profile' && data.username) {
          router.push(`/profile/${data.username}`);
        }
      });

    return () => {
      subscription.unsubscribe();
      notifListenerRef.current?.remove();
      responseListenerRef.current?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (!error && data) {
      setUser(data);
    }
  }

  async function registerPushToken(userId: string) {
    try {
      if (Platform.OS === 'web') return;

      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') return;

      const projectId =
        Constants.default.expoConfig?.extra?.eas?.projectId ??
        Constants.default.easConfig?.projectId;

      if (!projectId) return;

      const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });

      // Save to profile
      await supabase
        .from('profiles')
        .update({ push_token: tokenData.data })
        .eq('id', userId);
    } catch {
      // Silently fail  push is optional
    }
  }

  return {
    user,
    session,
    isAuthenticated: !!session,
    isLoading,
  };
}