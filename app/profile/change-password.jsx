import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter }    from 'expo-router';
import * as Haptics     from 'expo-haptics';

import { updatePassword } from '../../services/authService';
import { useColors }      from '../../context/ThemeContext';
import ScreenHeader       from '../../components/common/ScreenHeader';
import Input              from '../../components/common/Input';
import Button             from '../../components/common/Button';
import Toast              from '../../components/common/Toast';

export default function ChangePassword() {
  const router = useRouter();
  const colors = useColors();

  const [form, setForm] = useState({
    oldPassword:     '',
    newPassword:     '',
    confirmPassword: '',
  });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast]     = useState({ visible: false, message: '', type: 'info' });

  const showToast = (message, type = 'info') =>
    setToast({ visible: true, message, type });

  const validate = () => {
    const errs = {};
    if (!form.oldPassword)                         errs.oldPassword     = 'Current password is required';
    if (form.newPassword.length < 8)               errs.newPassword     = 'Must be at least 8 characters';
    if (form.newPassword !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (form.newPassword === form.oldPassword)     errs.newPassword     = 'New password must be different';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = async () => {
    if (!validate()) return;
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      await updatePassword({
        oldPassword: form.oldPassword,
        newPassword: form.newPassword,
      });
      showToast('✅ Password changed successfully!', 'success');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => router.back(), 1500);
    } catch (err) {
      showToast(err.message || 'Failed to change password', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <ScreenHeader title="Change Password" showBack />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Info box */}
          <View style={[styles.infoBox, { backgroundColor: colors.primaryLight }]}>
            <Text style={styles.infoEmoji}>🔐</Text>
            <Text style={[styles.infoText, { color: colors.primary }]}>
              Choose a strong password with at least 8 characters, including numbers and symbols.
            </Text>
          </View>

          {/* Form card */}
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Input
              label="Current Password"
              placeholder="Your current password"
              value={form.oldPassword}
              onChangeText={(v) => setForm({ ...form, oldPassword: v })}
              error={errors.oldPassword}
              secureTextEntry
              leftIcon="🔒"
            />

            <Input
              label="New Password"
              placeholder="At least 8 characters"
              value={form.newPassword}
              onChangeText={(v) => setForm({ ...form, newPassword: v })}
              error={errors.newPassword}
              secureTextEntry
              leftIcon="🔑"
            />

            <Input
              label="Confirm New Password"
              placeholder="Repeat new password"
              value={form.confirmPassword}
              onChangeText={(v) => setForm({ ...form, confirmPassword: v })}
              error={errors.confirmPassword}
              secureTextEntry
              leftIcon="✅"
            />

            {/* Strength indicator */}
            {form.newPassword.length > 0 && (
              <PasswordStrength password={form.newPassword} colors={colors} />
            )}
          </View>

          <Button
            title="Change Password"
            onPress={handleChange}
            loading={loading}
            icon="🔐"
          />

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((t) => ({ ...t, visible: false }))}
      />
    </SafeAreaView>
  );
}

// ── Password Strength Component ───────────────────────────────────
const PasswordStrength = ({ password, colors }) => {
  const getStrength = () => {
    let score = 0;
    if (password.length >= 8)                 score++;
    if (password.length >= 12)                score++;
    if (/[A-Z]/.test(password))              score++;
    if (/[0-9]/.test(password))              score++;
    if (/[^A-Za-z0-9]/.test(password))       score++;
    return score;
  };

  const score   = getStrength();
  const labels  = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
  const barColors = ['', colors.danger, colors.warning, colors.warning, colors.success, colors.success];

  return (
    <View style={pwStyles.container}>
      <View style={pwStyles.bars}>
        {[1,2,3,4,5].map((i) => (
          <View
            key={i}
            style={[
              pwStyles.bar,
              { backgroundColor: i <= score ? barColors[score] : colors.border },
            ]}
          />
        ))}
      </View>
      <Text style={[pwStyles.label, { color: barColors[score] || colors.textMuted }]}>
        {score > 0 ? labels[score] : ''}
      </Text>
    </View>
  );
};

const pwStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           10,
    marginTop:     -8,
  },
  bars: {
    flex:          1,
    flexDirection: 'row',
    gap:           4,
  },
  bar: {
    flex:         1,
    height:       4,
    borderRadius: 2,
  },
  label: {
    fontSize:   12,
    fontWeight: '600',
    minWidth:   70,
  },
});

const styles = StyleSheet.create({
  safe:  { flex: 1 },
  flex:  { flex: 1 },
  scroll: { padding: 20, gap: 16, paddingBottom: 40 },
  infoBox: {
    flexDirection: 'row',
    gap:           12,
    borderRadius:  16,
    padding:       16,
    alignItems:    'flex-start',
  },
  infoEmoji: { fontSize: 22 },
  infoText: {
    flex:       1,
    fontSize:   13,
    lineHeight: 20,
    fontWeight: '500',
  },
  card: {
    borderRadius: 20,
    padding:      20,
    gap:          4,
    borderWidth:  1,
    shadowColor:  '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity:0.06,
    shadowRadius: 8,
    elevation:    2,
  },
});