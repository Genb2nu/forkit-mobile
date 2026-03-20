// ============================================================
// ForkIt  AuthPromptSheet
// CRITICAL: Never navigate away  always show this sheet for guest actions
// Uses @gorhom/bottom-sheet BottomSheetModal
// ============================================================
import React, { useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';

export type AuthPromptAction = 'vote' | 'save' | 'follow' | 'submit' | 'sync';

interface AuthPromptSheetProps {
  action: AuthPromptAction;
  isVisible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const ACTION_COPY: Record<
  AuthPromptAction,
  { icon: string; title: string; subtitle: string }
> = {
  vote:   { icon: '❤️',  title: 'Vote for this recipe',  subtitle: 'Help it climb the leaderboard.' },
  save:   { icon: '🔖', title: 'Save this recipe',       subtitle: 'Sync saves across all your devices.' },
  follow: { icon: '👤', title: 'Follow this creator',    subtitle: 'Get their new recipes first.' },
  submit: { icon: '🍴', title: 'Share your recipe',      subtitle: 'Free. Takes 2 minutes.' },
  sync:   { icon: '☁️', title: 'Sync your swipes',       subtitle: "You've swiped right! Sign in to save them permanently." },
};

const SNAP_POINTS = ['55%'];

export default function AuthPromptSheet({
  action,
  isVisible,
  onClose,
  onSuccess,
}: AuthPromptSheetProps) {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const copy = ACTION_COPY[action];

  useEffect(() => {
    if (isVisible) {
      bottomSheetRef.current?.present();
    } else {
      bottomSheetRef.current?.dismiss();
    }
  }, [isVisible]);

  const handleDismiss = useCallback(() => {
    onClose();
  }, [onClose]);

  const handleGoogleAuth = useCallback(() => {
    onClose();
    router.push('/(auth)/login');
  }, [onClose]);

  const handleEmailAuth = useCallback(() => {
    onClose();
    router.push('/(auth)/login');
  }, [onClose]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.6}
      />
    ),
    []
  );

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      snapPoints={SNAP_POINTS}
      onDismiss={handleDismiss}
      backdropComponent={renderBackdrop}
      handleIndicatorStyle={styles.handle}
      backgroundStyle={styles.background}
      enablePanDownToClose
    >
      <BottomSheetView style={styles.container}>
        {/* Orange accent bar */}
        <LinearGradient
          colors={[Colors.fire, Colors.ember]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.accentBar}
        />

        {/* Icon + headline */}
        <Text style={styles.icon}>{copy.icon}</Text>
        <Text style={styles.title}>{copy.title}</Text>
        <Text style={styles.subtitle}>{copy.subtitle}</Text>

        {/* Auth buttons */}
        <View style={styles.buttons}>
          {/* Google */}
          <TouchableOpacity style={styles.googleBtn} onPress={handleGoogleAuth} activeOpacity={0.85}>
            <Text style={styles.googleText}>🔵  Continue with Google</Text>
          </TouchableOpacity>

          {/* Email */}
          <TouchableOpacity style={styles.emailBtn} onPress={handleEmailAuth} activeOpacity={0.85}>
            <Text style={styles.emailText}>Continue with email →</Text>
          </TouchableOpacity>
        </View>

        {/* Dismiss */}
        <TouchableOpacity onPress={onClose} style={styles.dismissBtn}>
          <Text style={styles.dismissText}>No thanks, keep browsing</Text>
        </TouchableOpacity>
      </BottomSheetView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  background:  { backgroundColor: Colors.bg2, borderRadius: 24 },
  handle:      { backgroundColor: 'rgba(255,255,255,0.2)', width: 40, height: 4 },
  container:   { flex: 1, alignItems: 'center', paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xl },
  accentBar:   { width: '100%', height: 3, borderRadius: 3, marginBottom: Spacing.lg },
  icon:        { fontSize: 48, marginBottom: Spacing.sm },
  title:       { fontFamily: 'PlayfairDisplay_900Black', fontSize: 22, color: Colors.cream, textAlign: 'center', marginBottom: Spacing.sm },
  subtitle:    { fontFamily: 'DMSans_400Regular', fontSize: 14, color: Colors.muted, textAlign: 'center', marginBottom: Spacing.xl },
  buttons:     { width: '100%', gap: 12 },
  googleBtn:   { backgroundColor: '#fff', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  googleText:  { fontFamily: 'DMSans_600SemiBold', fontSize: 15, color: '#111' },
  emailBtn:    { borderWidth: 1, borderColor: Colors.border, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  emailText:   { fontFamily: 'DMSans_500Medium', fontSize: 15, color: Colors.cream },
  dismissBtn:  { marginTop: Spacing.lg },
  dismissText: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: Colors.muted },
});