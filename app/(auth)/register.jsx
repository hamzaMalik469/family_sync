import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, TouchableOpacity,
} from 'react-native';
import { useRouter }  from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Colors   from '../../constants/colors';
import Button   from '../../components/common/Button';
import Input    from '../../components/common/Input';
import Toast    from '../../components/common/Toast';
import { useAuth } from '../../hooks/useAuth';
import { validateRegisterForm } from '../../utils/validators';
import Config from '../../constants/config';

const ROLES = [
  { label: 'Parent',      value: 'parent',      emoji: '👨‍👩‍👧' },
  { label: 'Child',       value: 'child',        emoji: '🧒' },
  { label: 'Grandparent', value: 'grandparent',  emoji: '👴' },
  { label: 'Other',       value: 'other',        emoji: '👤' },
];

export default function Register() {
  const router = useRouter();
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'parent',
  });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast]     = useState({ visible: false, message: '', type: 'error' });

  const showToast = (message, type = 'error') =>
    setToast({ visible: true, message, type });

  const handleRegister = async () => {
    const { isValid, errors: formErrors } = validateRegisterForm(form);
    if (!isValid) { setErrors(formErrors); return; }
    setErrors({});
    setLoading(true);

    const result = await register(form);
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
          {/* Back button */}
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>
              Join FamilySync and start organizing together
            </Text>
          </View>

          <View style={styles.card}>
            <Input
              label="Your Full Name"
              placeholder="e.g. John Smith"
              value={form.name}
              onChangeText={(v) => setForm({ ...form, name: v })}
              error={errors.name}
              autoCapitalize="words"
              autoComplete="name"
              leftIcon="👤"
              maxLength={Config.MAX_FAMILY_NAME}
            />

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
              placeholder="At least 8 characters"
              value={form.password}
              onChangeText={(v) => setForm({ ...form, password: v })}
              error={errors.password}
              secureTextEntry
              leftIcon="🔒"
            />

            {/* Role selector */}
            <Text style={styles.roleLabel}>Your Role in the Family</Text>
            <View style={styles.roleGrid}>
              {ROLES.map((r) => (
                <TouchableOpacity
                  key={r.value}
                  onPress={() => setForm({ ...form, role: r.value })}
                  style={[
                    styles.roleChip,
                    form.role === r.value && styles.roleChipActive,
                  ]}
                  activeOpacity={0.75}
                >
                  <Text style={styles.roleEmoji}>{r.emoji}</Text>
                  <Text
                    style={[
                      styles.roleText,
                      form.role === r.value && styles.roleTextActive,
                    ]}
                  >
                    {r.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Button
              title="Create Account"
              onPress={handleRegister}
              loading={loading}
              icon="🏠"
              style={styles.registerBtn}
            />

            <TouchableOpacity
              onPress={() => router.replace('/(auth)/login')}
              style={styles.linkBtn}
            >
              <Text style={styles.linkText}>
                Already have an account?{' '}
                <Text style={styles.linkHighlight}>Sign In</Text>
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
  safe:   { flex: 1, backgroundColor: Colors.background },
  flex:   { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },
  backBtn: { paddingTop: 16, paddingBottom: 8 },
  backText: { fontSize: 15, color: Colors.primary, fontWeight: '600' },
  header:   { paddingVertical: 24, gap: 8 },
  title:    { fontSize: 28, fontWeight: '800', color: Colors.textPrimary },
  subtitle: { fontSize: 15, color: Colors.textSecondary, lineHeight: 22 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius:    24,
    padding:         24,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.08,
    shadowRadius:    12,
    elevation:       4,
    gap:             0,
  },
  roleLabel: {
    fontSize:     14,
    fontWeight:   '600',
    color:        Colors.textPrimary,
    marginBottom: 10,
  },
  roleGrid: {
    flexDirection:  'row',
    flexWrap:       'wrap',
    gap:            10,
    marginBottom:   20,
  },
  roleChip: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius:    12,
    borderWidth:     1.5,
    borderColor:     Colors.border,
    backgroundColor: Colors.surfaceSecond,
  },
  roleChipActive: {
    borderColor:     Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  roleEmoji: { fontSize: 18 },
  roleText:  { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  roleTextActive: { color: Colors.primary },
  registerBtn: { marginTop: 8 },
  linkBtn: { alignItems: 'center', padding: 12, marginTop: 4 },
  linkText: { fontSize: 14, color: Colors.textSecondary },
  linkHighlight: { color: Colors.primary, fontWeight: '700' },
});