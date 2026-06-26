import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Colors from '../constants/colors';
import Button from '../components/common/Button';

export default function NotFound() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🔍</Text>
      <Text style={styles.title}>Page Not Found</Text>
      <Text style={styles.message}>
        The screen you're looking for doesn't exist.
      </Text>
      <Button
        title="Go Home"
        onPress={() => router.replace('/(tabs)')}
        fullWidth={false}
        style={styles.btn}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex:            1,
    alignItems:      'center',
    justifyContent:  'center',
    backgroundColor: Colors.background,
    paddingHorizontal: 40,
    gap:             16,
  },
  emoji:   { fontSize: 64 },
  title:   { fontSize: 24, fontWeight: '800', color: Colors.textPrimary },
  message: { fontSize: 15, color: Colors.textSecondary, textAlign: 'center' },
  btn:     { marginTop: 8 },
});