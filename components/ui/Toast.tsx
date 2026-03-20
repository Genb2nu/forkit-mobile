// Placeholder — Phase 6 will integrate a toast library
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';

interface ToastProps { message: string }

export default function Toast({ message }: ToastProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.bg2, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: Colors.border,
  },
  text: { color: Colors.cream, fontFamily: 'DMSans_400Regular', fontSize: 14 },
});
