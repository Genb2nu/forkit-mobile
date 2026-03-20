// ============================================================
// ForkIt  AppHeader
// Left: ForkIt logo | Right: bell (auth) + avatar/SignIn
// Bell reads unread count from useNotifications hook
// ============================================================
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Spacing';
import { useAuthStore } from '@/stores/authStore';
import { useNotifications } from '@/hooks/useNotifications';
import Avatar from '@/components/ui/Avatar';

export default function AppHeader() {
  const { user, session } = useAuthStore();
  const insets = useSafeAreaInsets();
  const isAuthenticated = !!session;
  const { unreadCount } = useNotifications();

  const initials = user?.display_name
    ? user.display_name.slice(0, 2).toUpperCase()
    : user?.username?.slice(0, 2).toUpperCase() ?? '??';

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
      {/* Logo */}
      <TouchableOpacity onPress={() => router.push('/(tabs)/')} activeOpacity={0.8}>
        <Text style={styles.logo}>
          <Text style={styles.logoFork}>Fork</Text>
          <Text style={styles.logoFire}>{'\uD83D\uDD25'}</Text>
          <Text style={styles.logoIt}>It</Text>
        </Text>
      </TouchableOpacity>

      {/* Right controls */}
      <View style={styles.right}>
        {isAuthenticated && (
          <TouchableOpacity
            onPress={() => router.push('/notifications')}
            style={styles.bellBtn}
            activeOpacity={0.8}
          >
            <Text style={styles.bellIcon}>{'\uD83D\uDD14'}</Text>
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {unreadCount > 9 ? '9+' : String(unreadCount)}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}

        {isAuthenticated ? (
          <TouchableOpacity
            onPress={() => router.push(`/profile/${user?.username ?? ''}`)}
            activeOpacity={0.8}
          >
            <Avatar initials={initials} size={34} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => router.push('/(auth)/login')}
            activeOpacity={0.8}
            style={styles.signInBtn}
          >
            <Text style={styles.signInText}>Sign In</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  logo:      { flexDirection: 'row' },
  logoFork:  { fontFamily: 'PlayfairDisplay_900Black', fontSize: 22, color: Colors.cream },
  logoFire:  { fontSize: 18 },
  logoIt:    { fontFamily: 'PlayfairDisplay_900Black', fontSize: 22, color: Colors.fire },
  right:     { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bellBtn:   { position: 'relative' },
  bellIcon:  { fontSize: 22 },
  badge: {
    position: 'absolute', top: -4, right: -4,
    backgroundColor: Colors.ember, borderRadius: 8,
    minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText:   { fontFamily: 'DMMono_400Regular', fontSize: 9, color: '#fff' },
  signInBtn: {
    borderWidth: 1, borderColor: Colors.fire,
    borderRadius: 20, paddingVertical: 5, paddingHorizontal: 14,
  },
  signInText: { fontFamily: 'DMSans_600SemiBold', fontSize: 13, color: Colors.fire },
});