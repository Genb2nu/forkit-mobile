import { TextInput, TextInputProps, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';

export default function Input(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={Colors.muted}
      style={[styles.input, props.style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: Colors.bg2,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    color: Colors.cream,
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
  },
});
