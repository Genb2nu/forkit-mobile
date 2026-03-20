import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';

interface BadgeProps { label: string; color?: string }

export default function Badge({ label, color = Colors.fire }: BadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: `${color}22`, borderColor: `${color}44` }]}>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: 6, paddingVertical: 3, paddingHorizontal: 8, borderWidth: 1 },
  label: { fontFamily: 'DMMono_400Regular', fontSize: 11 },
});
