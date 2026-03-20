// ============================================================
// ForkIt — OfflineBanner
// Shows a banner when device is offline (NetInfo)
// ============================================================
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '@/constants/Colors';

export default function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const translateY = useSharedValue(-50);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const offline = !(state.isConnected && state.isInternetReachable !== false);
      setIsOffline(offline);
      translateY.value = withTiming(offline ? 0 : -50, { duration: 300 });
    });
    return () => unsubscribe();
  }, [translateY]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!isOffline) return null;

  return (
    <Animated.View style={[styles.banner, animStyle]}>
      <Text style={styles.text}>📡 No internet connection</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.ember,
    paddingVertical: 8,
    paddingHorizontal: 16,
    zIndex: 999,
    alignItems: 'center',
  },
  text: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: '#fff',
  },
});
