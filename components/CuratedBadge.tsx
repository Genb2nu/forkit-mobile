// ForkIt — CuratedBadge
// Shown instead of creator row when recipe.source === 'curated'
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';

export default function CuratedBadge() {
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>🍴 ForkIt Curated</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34,197,94,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.35)',
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 10,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 12,
    color: Colors.forest,
    letterSpacing: 0.3,
  },
});