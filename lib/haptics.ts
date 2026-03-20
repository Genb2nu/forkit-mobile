// ============================================================
// ForkIt – Platform-aware Haptics
// No-ops on web to avoid Chrome vibration warnings
// ============================================================
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

let RealHaptics: typeof import('expo-haptics') | null = null;
if (!isWeb) {
  RealHaptics = require('expo-haptics');
}

// Re-export the enums so callers don't need a separate import
export const ImpactFeedbackStyle = {
  Light: 'Light' as const,
  Medium: 'Medium' as const,
  Heavy: 'Heavy' as const,
  Rigid: 'Rigid' as const,
  Soft: 'Soft' as const,
};

export const NotificationFeedbackType = {
  Success: 'Success' as const,
  Warning: 'Warning' as const,
  Error: 'Error' as const,
};

export async function impactAsync(style?: string): Promise<void> {
  if (isWeb || !RealHaptics) return;
  return RealHaptics.impactAsync(style as any);
}

export async function selectionAsync(): Promise<void> {
  if (isWeb || !RealHaptics) return;
  return RealHaptics.selectionAsync();
}

export async function notificationAsync(type?: string): Promise<void> {
  if (isWeb || !RealHaptics) return;
  return RealHaptics.notificationAsync(type as any);
}
