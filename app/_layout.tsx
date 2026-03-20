// ============================================================
// ForkIt  Root Layout
// Routing logic: onboarding (first install)  auth  tabs
// CRITICAL: Guest can always reach (tabs)/ without auth
// ============================================================
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Stack, router } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import {
  PlayfairDisplay_900Black,
  PlayfairDisplay_700Bold_Italic,
} from '@expo-google-fonts/playfair-display';
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
} from '@expo-google-fonts/dm-sans';
import { DMMono_400Regular } from '@expo-google-fonts/dm-mono';
import * as SplashScreen from 'expo-splash-screen';
import { StorageAdapter } from '@/lib/storage';
import { StatusBar } from 'expo-status-bar';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import ErrorBoundary from '@/components/ui/ErrorBoundary';
import OfflineBanner from '@/components/ui/OfflineBanner';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 60 * 5, retry: 2 },
  },
});

const ONBOARDING_KEY = 'onboarding_complete';

export default function RootLayout() {
  const { setSession, setLoading } = useAuthStore();
  const [appReady, setAppReady] = useState(false);

  const [fontsLoaded] = useFonts({
    PlayfairDisplay_900Black,
    PlayfairDisplay_700Bold_Italic,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMMono_400Regular,
  });

  // Session listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setLoading(false);
      }
    );
    return () => subscription.unsubscribe();
  }, [setSession, setLoading]);

  // Initial routing: onboarding check
  useEffect(() => {
    if (!fontsLoaded) return;

    async function determineInitialRoute() {
      const onboardingDone = await StorageAdapter.getItem(ONBOARDING_KEY);
      if (!onboardingDone) {
        router.replace('/(auth)/onboarding');
      } else {
        router.replace('/(tabs)/');
      }
      setAppReady(true);
      SplashScreen.hideAsync();
    }

    determineInitialRoute();
  }, [fontsLoaded]);

  if (!fontsLoaded || !appReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <BottomSheetModalProvider>
          <ErrorBoundary>
            <StatusBar style="light" />
            <View style={{ flex: 1 }}>
              <OfflineBanner />
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(auth)" options={{ headerShown: false }} />
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen
                  name="recipe/[id]"
                  options={{ presentation: 'modal', headerShown: false }}
                />
                <Stack.Screen
                  name="profile/[username]"
                  options={{ presentation: 'card', headerShown: false }}
                />
                <Stack.Screen
                  name="notifications"
                  options={{ presentation: 'modal', headerShown: false }}
                />
                <Stack.Screen
                  name="saved"
                  options={{ presentation: 'modal', headerShown: false }}
                />
              </Stack>
            </View>
          </ErrorBoundary>
        </BottomSheetModalProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}