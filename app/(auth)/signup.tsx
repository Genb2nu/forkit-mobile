// ============================================================
// ForkIt  Signup Screen
// Username + email + password with Zod validation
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
import { z } from 'zod';
import { supabase } from '@/lib/supabase';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';

const SignupSchema = z
  .object({
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters.')
      .max(20, 'Username must be at most 20 characters.')
      .regex(/^[a-z0-9_]+$/, 'Username may only contain lowercase letters, numbers, and underscores.'),
    email: z.string().email('Please enter a valid email.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type FieldErrors = Partial<Record<keyof z.infer<typeof SignupSchema>, string>>;

export default function SignupScreen() {
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const handleSignUp = useCallback(async () => {
    setServerError(null);
    setFieldErrors({});

    const result = SignupSchema.safeParse({ username, email, password, confirmPassword });
    if (!result.success) {
      const errors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof FieldErrors;
        if (!errors[field]) errors[field] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { username: username.trim() },
        },
      });
      if (authError) throw authError;

      if (data.user) {
        // Create profile row
        await supabase.from('profiles').upsert({
          id: data.user.id,
          username: username.trim(),
          display_name: username.trim(),
          social_links: {},
        });
        router.replace('/(tabs)/');
      }
    } catch (e: unknown) {
      setServerError(e instanceof Error ? e.message : 'Sign up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [username, email, password, confirmPassword]);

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
        <Text style={styles.tagline}>Join the community.</Text>

        {/* Username */}
        <View style={styles.fieldBlock}>
          <TextInput
            style={[styles.input, fieldErrors.username ? styles.inputError : null]}
            placeholder="Username (e.g. chef_mario)"
            placeholderTextColor={Colors.muted}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {fieldErrors.username && <Text style={styles.fieldErrorText}>{fieldErrors.username}</Text>}
        </View>

        {/* Email */}
        <View style={styles.fieldBlock}>
          <TextInput
            style={[styles.input, fieldErrors.email ? styles.inputError : null]}
            placeholder="Email address"
            placeholderTextColor={Colors.muted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {fieldErrors.email && <Text style={styles.fieldErrorText}>{fieldErrors.email}</Text>}
        </View>

        {/* Password */}
        <View style={styles.fieldBlock}>
          <View style={styles.passwordRow}>
            <TextInput
              style={[styles.input, { flex: 1 }, fieldErrors.password ? styles.inputError : null]}
              placeholder="Password (min 8 chars)"
              placeholderTextColor={Colors.muted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPassword((s) => !s)} style={styles.eyeBtn}>
              <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>
          {fieldErrors.password && <Text style={styles.fieldErrorText}>{fieldErrors.password}</Text>}
        </View>

        {/* Confirm Password */}
        <View style={styles.fieldBlock}>
          <TextInput
            style={[styles.input, fieldErrors.confirmPassword ? styles.inputError : null]}
            placeholder="Confirm password"
            placeholderTextColor={Colors.muted}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
          />
          {fieldErrors.confirmPassword && (
            <Text style={styles.fieldErrorText}>{fieldErrors.confirmPassword}</Text>
          )}
        </View>

        {/* Server error */}
        {serverError && <Text style={styles.serverError}>{serverError}</Text>}

        {/* Submit */}
        <TouchableOpacity onPress={handleSignUp} disabled={loading} style={styles.btnWrapper}>
          <LinearGradient
            colors={[Colors.fire, Colors.ember]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.btn}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Create Account 🚀</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>

        {/* Login link */}
        <TouchableOpacity onPress={() => router.push('/(auth)/login')} style={styles.linkRow}>
          <Text style={styles.linkText}>
            Already have an account?{' '}
            <Text style={styles.linkHighlight}>Sign in</Text>
          </Text>
        </TouchableOpacity>

        {/* Guest */}
        <TouchableOpacity onPress={() => router.replace('/(tabs)/')} style={styles.guestBtn}>
          <Text style={styles.guestText}>Continue as Guest →</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:      { flex: 1, backgroundColor: Colors.bg },
  content:        { paddingHorizontal: Spacing.lg, alignItems: 'center', gap: 12 },
  logoRow:        { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs },
  logoFork:       { fontFamily: 'PlayfairDisplay_900Black', fontSize: 36, color: Colors.cream },
  logoFire:       { fontSize: 28, marginHorizontal: 2 },
  logoIt:         { fontFamily: 'PlayfairDisplay_900Black', fontSize: 36, color: Colors.fire },
  tagline:        { fontFamily: 'DMSans_400Regular', fontSize: 14, color: Colors.muted, marginBottom: Spacing.lg },
  fieldBlock:     { width: '100%', gap: 4 },
  input:          {
    width: '100%', backgroundColor: Colors.bg2,
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: 12, paddingVertical: 13, paddingHorizontal: 16,
    color: Colors.cream, fontFamily: 'DMSans_400Regular', fontSize: 15,
  },
  inputError:     { borderColor: Colors.ember },
  fieldErrorText: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: Colors.ember, paddingLeft: 4 },
  passwordRow:    { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyeBtn:         { padding: 8 },
  eyeIcon:        { fontSize: 20 },
  serverError:    { fontFamily: 'DMSans_400Regular', fontSize: 13, color: Colors.ember, width: '100%' },
  btnWrapper:     { width: '100%', marginTop: Spacing.sm },
  btn:            { borderRadius: 30, paddingVertical: 15, alignItems: 'center' },
  btnText:        { fontFamily: 'DMSans_600SemiBold', fontSize: 16, color: '#fff' },
  linkRow:        { marginTop: Spacing.sm },
  linkText:       { fontFamily: 'DMSans_400Regular', fontSize: 14, color: Colors.muted },
  linkHighlight:  { color: Colors.fire },
  guestBtn:       { marginTop: Spacing.md },
  guestText:      { fontFamily: 'DMSans_400Regular', fontSize: 14, color: `${Colors.cream}99`, textDecorationLine: 'underline' },
});