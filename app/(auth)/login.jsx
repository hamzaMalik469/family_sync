import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Colors  from '../../constants/colors';
import Button  from '../../components/common/Button';
import Input   from '../../components/common/Input';
import Toast   from '../../components/common/Toast';
import { useAuth } from '../../hooks/useAuth';
import { validateLoginForm } from '../../utils/validators';

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();

  const [form, setForm]       = useState({ email: '', password: '' });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast]     = useState({ visible: false, message: '', type: 'error' });

  const showToast = (message, type = 'error') =>
    setToast({ visible: true, message, type });

  const handleLogin = async () => {
    const { isValid, errors: formErrors } = validateLoginForm(form);
    if (!isValid) { setErrors(formErrors); return; }
    setErrors({});
    setLoading(true);

    const result = await login(form);
    if (!result.success) {
      showToast(result.error);
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            {/* <Text style={styles.appIcon}>🏠</Text> */}
            <Text style={styles.appName}>FamilySync</Text>
            <Text style={styles.tagline}>Welcome back!</Text>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign In</Text>

            <Input
              label="Email Address"
              placeholder="your@email.com"
              value={form.email}
              onChangeText={(v) => setForm({ ...form, email: v })}
              error={errors.email}
              keyboardType="email-address"
              autoComplete="email"
              leftIcon="📧"
            />

            <Input
              label="Password"
              placeholder="Your password"
              value={form.password}
              onChangeText={(v) => setForm({ ...form, password: v })}
              error={errors.password}
              secureTextEntry
              leftIcon="🔒"
            />

            <Button
              title="Sign In"
              onPress={handleLogin}
              loading={loading}
              style={styles.loginBtn}
            />

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              onPress={() => router.push('/(auth)/register')}
              style={styles.linkBtn}
            >
              <Text style={styles.linkText}>
                Don't have an account?{' '}
                <Text style={styles.linkHighlight}>Create one</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast({ ...toast, visible: false })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex:            1,
    backgroundColor: Colors.background,
  },
  flex: { flex: 1 },
  scroll: {
    flexGrow:         1,
    paddingHorizontal: 24,
    paddingBottom:    40,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  appIcon: {
    fontSize: 56,
  },
  appName: {
    fontSize:   28,
    fontWeight: '800',
    color:      Colors.primary,
  },
  tagline: {
    fontSize: 15,
    color:    Colors.textSecondary,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius:    24,
    padding:         24,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.08,
    shadowRadius:    12,
    elevation:       4,
  },
  cardTitle: {
    fontSize:     22,
    fontWeight:   '800',
    color:        Colors.textPrimary,
    marginBottom: 24,
  },
  loginBtn: {
    marginTop: 8,
  },
  divider: {
    flexDirection:  'row',
    alignItems:     'center',
    marginVertical: 20,
    gap:            12,
  },
  dividerLine: {
    flex:            1,
    height:          1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    fontSize: 13,
    color:    Colors.textMuted,
  },
  linkBtn: {
    alignItems: 'center',
    padding:    8,
  },
  linkText: {
    fontSize: 14,
    color:    Colors.textSecondary,
  },
  linkHighlight: {
    color:      Colors.primary,
    fontWeight: '700',
  },
});