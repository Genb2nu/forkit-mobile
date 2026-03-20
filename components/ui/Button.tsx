import { TouchableOpacity, Text, TouchableOpacityProps, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';

interface ButtonProps extends TouchableOpacityProps {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
}

export default function Button({ label, variant = 'primary', style, ...props }: ButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.base, styles[variant], style as object]}
      activeOpacity={0.8}
      {...props}
    >
      <Text style={[styles.label, variant === 'ghost' && styles.ghostLabel]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base:        { borderRadius: 12, paddingVertical: 14, paddingHorizontal: 24, alignItems: 'center' },
  primary:     { backgroundColor: Colors.fire },
  secondary:   { backgroundColor: Colors.bg2, borderWidth: 1, borderColor: Colors.border },
  ghost:       { backgroundColor: 'transparent' },
  label:       { color: Colors.cream, fontFamily: 'DMSans_600SemiBold', fontSize: 16 },
  ghostLabel:  { color: Colors.muted },
});
