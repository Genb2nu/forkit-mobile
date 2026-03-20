import { View, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';

interface ProgressBarProps { progress: number; color?: string; height?: number }

export default function ProgressBar({ progress, color = Colors.fire, height = 4 }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <View style={[styles.track, { height }]}>
      <View style={[styles.fill, { width: `${clamped * 100}%`, backgroundColor: color, height }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { backgroundColor: Colors.bg3, borderRadius: 4, overflow: 'hidden', width: '100%' },
  fill:  { borderRadius: 4 },
});
