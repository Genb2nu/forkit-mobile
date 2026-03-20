import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';

interface AvatarProps { initials: string; size?: number; color?: string }

export default function Avatar({ initials, size = 40, color = Colors.fire }: AvatarProps) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: `${color}33` }]}>
      <Text style={[styles.initials, { color, fontSize: size * 0.38 }]}>{initials.toUpperCase().slice(0, 2)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar:   { alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: 'DMSans_600SemiBold' },
});
