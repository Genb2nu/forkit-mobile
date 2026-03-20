// ============================================================
// ForkIt  Login Screen
// Google OAuth, email/password, Guest bypass
// ============================================================
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Email / Password Sign In ──────────────────────────────
  const handleEmailSignIn = useCallback(async () => {
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) throw authError;
      router.replace('/(tabs)/');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [email, password]);

  // ── Google OAuth ──────────────────────────────────────────
  const handleGoogleSignIn = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const redirectTo = makeRedirectUri({ scheme: 'forkit', path: 'auth/callback' });
      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          skipBrowserRedirect: true,
        },
      });
      if (oauthError) throw oauthError;
      if (data?.url) {
        const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
        if (result.type === 'success' && result.url) {
          const url = new URL(result.url);
          const accessToken = url.searchParams.get('access_token');
          const refreshToken = url.searchParams.get('refresh_token');
          if (accessToken && refreshToken) {
            await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
            router.replace('/(tabs)/');
          }
        }
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Google sign in failed.');
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Guest (bypass auth entirely) ─────────────────────────
  const handleGuest = useCallback(() => {
    router.replace('/(tabs)/');
  }, []);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.xl, paddingBottom: insets.bottom + Spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo */}
        <View style={styles.logoRow}>
          <Text style={styles.logoFork}>Fork</Text>
          <Text style={styles.logoFire}>🔥</Text>
          <Text style={styles.logoIt}>It</Text>
        </View>
        <Text style={styles.tagline}>Swipe. Cook. Conquer.</Text>

        {/* Google */}
        <TouchableOpacity
          style={styles.googleBtn}
          onPress={handleGoogleSignIn}
          activeOpacity={0.85}
          disabled={loading}
        >
          <Text style={styles.googleText}>🔵  Continue with Google</Text>
        </TouchableOpacity>

        {/* Facebook */}
        <TouchableOpacity
          style={styles.facebookBtn}
          onPress={() => setError('Facebook OAuth coming soon.')}
          activeOpacity={0.85}
          disabled={loading}
        >
          <Text style={styles.facebookText}>🔷  Continue with Facebook</Text>
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or continue with email</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Email */}
        <TextInput
          style={styles.input}
          placeholder="Email address"
          placeholderTextColor={Colors.muted}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus
        />

        {/* Password */}
        <View style={styles.passwordRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Password"
            placeholderTextColor={Colors.muted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
          />
          <TouchableOpacity
            onPress={() => setShowPassword((s) => !s)}
            style={styles.eyeBtn}
          >
            <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
          </TouchableOpacity>
        </View>

        {/* Error */}
        {error && <Text style={styles.errorText}>{error}</Text>}

        {/* Sign In */}
        <TouchableOpacity
          onPress={handleEmailSignIn}
          disabled={loading}
          activeOpacity={0.9}
          style={styles.signInWrapper}
        >
          <LinearGradient
            colors={[Colors.fire, Colors.ember]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.signInBtn}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.signInText}>Sign In</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        {/* Sign up link */}
        <TouchableOpacity onPress={() => router.push('/(auth)/signup')} style={styles.linkRow}>
          <Text style={styles.linkText}>
            Don&apos;t have an account?{' '}
            <Text style={styles.linkHighlight}>Sign up</Text>
          </Text>
        </TouchableOpacity>

        {/* Guest link */}
        <TouchableOpacity onPress={handleGuest} style={styles.guestBtn}>
          <Text style={styles.guestText}>Continue as Guest →</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: Colors.bg },
  content:       { paddingHorizontal: Spacing.lg, alignItems: 'center', gap: 14 },
  logoRow:       { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs },
  logoFork:      { fontFamily: 'PlayfairDisplay_900Black', fontSize: 40, color: Colors.cream },
  logoFire:      { fontSize: 32, marginHorizontal: 2 },
  logoIt:        { fontFamily: 'PlayfairDisplay_900Black', fontSize: 40, color: Colors.fire },
  tagline:       {
    fontFamily: 'DMSans_400Regular', fontSize: 14,
    color: Colors.muted, marginBottom: Spacing.xl,
  },
  googleBtn:     {
    width: '100%', backgroundColor: '#fff',
    borderRadius: 14, paddingVertical: 14, alignItems: 'center',
  },
  googleText:    { fontFamily: 'DMSans_600SemiBold', fontSize: 15, color: '#111' },
  facebookBtn:   {
    width: '100%', backgroundColor: '#1877F2',
    borderRadius: 14, paddingVertical: 14, alignItems: 'center',
  },
  facebookText:  { fontFamily: 'DMSans_600SemiBold', fontSize: 15, color: '#fff' },
  dividerRow:    { flexDirection: 'row', alignItems: 'center', width: '100%', gap: 8 },
  dividerLine:   { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText:   { fontFamily: 'DMSans_400Regular', fontSize: 12, color: Colors.muted },
  input:         {
    width: '100%', backgroundColor: Colors.bg2,
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: 12, paddingVertical: 13, paddingHorizontal: 16,
    color: Colors.cream, fontFamily: 'DMSans_400Regular', fontSize: 15,
  },
  passwordRow:   { flexDirection: 'row', width: '100%', alignItems: 'center', gap: 8 },
  eyeBtn:        { padding: 8 },
  eyeIcon:       { fontSize: 20 },
  errorText:     {
    fontFamily: 'DMSans_400Regular', fontSize: 13,
    color: Colors.ember, width: '100%',
  },
  signInWrapper: { width: '100%' },
  signInBtn:     { borderRadius: 30, paddingVertical: 15, alignItems: 'center' },
  signInText:    { fontFamily: 'DMSans_600SemiBold', fontSize: 16, color: '#fff' },
  linkRow:       { marginTop: Spacing.xs },
  linkText:      { fontFamily: 'DMSans_400Regular', fontSize: 14, color: Colors.muted },
  linkHighlight: { color: Colors.fire },
  guestBtn:      { marginTop: Spacing.lg },
  guestText:     {
    fontFamily: 'DMSans_400Regular', fontSize: 14,
    color: `${Colors.cream}99`,
    textDecorationLine: 'underline',
  },
});