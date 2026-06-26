import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter }    from 'expo-router';
import * as Haptics     from 'expo-haptics';

import { useAuthStore }   from '../../store/authStore';
import { useFamilyStore } from '../../store/familyStore';
import { updateProfile, updatePrefs } from '../../services/authService';
import { uploadProfilePhoto, getProfilePhotoUrl } from '../../services/storageService';
import { databases }      from '../../services/appwrite';
import { DATABASE_ID, COLLECTIONS } from '../../constants/appwrite';

import { useColors }      from '../../context/ThemeContext';
import Colors             from '../../constants/colors';
import ScreenHeader       from '../../components/common/ScreenHeader';
import Input              from '../../components/common/Input';
import Button             from '../../components/common/Button';
import Toast              from '../../components/common/Toast';
import ImagePickerComp    from '../../components/common/ImagePicker';

const ROLES = [
  { label: 'Parent',      value: 'parent',      emoji: '👨‍👩‍👧' },
  { label: 'Child',       value: 'child',        emoji: '🧒' },
  { label: 'Grandparent', value: 'grandparent',  emoji: '👴' },
  { label: 'Other',       value: 'other',        emoji: '👤' },
];

const AVATAR_COLORS = [
  '#FF6B6B','#4ECDC4','#45B7D1','#96CEB4',
  '#DDA0DD','#F5A623','#5CB85C','#9B59B6',
];

export default function EditProfile() {
  const router  = useRouter();
  const colors  = useColors();
  const { user, setUser, updateUserPrefs } = useAuthStore();
  const { members, updateMember } = useFamilyStore();

  const prefs  = user?.prefs || {};
  const member = members.find((m) => m.userId === user?.$id);

  const [form, setForm] = useState({
    name:        user?.name      || '',
    role:        prefs.role      || 'other',
    avatarColor: prefs.avatarColor || '#4A90E2',
  });
  const [selectedImageUri, setSelectedImageUri] = useState(null);
  const [loading, setLoading]   = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });

  const showToast = (message, type = 'info') =>
    setToast({ visible: true, message, type });

  // ── Handle image selected ────────────────────────────────────
  const handleImageSelected = useCallback((uri) => {
    setSelectedImageUri(uri);
  }, []);

  // ── Save profile ─────────────────────────────────────────────
  const handleSave = async () => {
    if (!form.name.trim()) {
      showToast('Name cannot be empty', 'error'); return;
    }

    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      let avatarUrl = member?.avatarUrl || '';

      // Upload new photo if selected
      if (selectedImageUri) {
        setPhotoLoading(true);
        try {
          const fileId = await uploadProfilePhoto(selectedImageUri, user.$id);
          avatarUrl = getProfilePhotoUrl(fileId) || '';
        } catch (photoErr) {
          showToast('Photo upload failed, profile saved without photo', 'warning');
        } finally {
          setPhotoLoading(false);
        }
      }

      // Update Appwrite Auth account name
      const updatedUser = await updateProfile({ name: form.name });

      // Update user prefs (role, avatarColor)
      await updatePrefs({
        role:        form.role,
        avatarColor: form.avatarColor,
      });

      // Update member document in database
      if (member?.$id) {
        await databases.updateDocument(
          DATABASE_ID,
          COLLECTIONS.MEMBERS,
          member.$id,
          {
            name:        form.name,
            role:        form.role,
            avatarColor: form.avatarColor,
            avatarUrl,
          }
        );
        updateMember(member.$id, {
          name:        form.name,
          role:        form.role,
          avatarColor: form.avatarColor,
          avatarUrl,
        });
      }

      // Update local auth store
      setUser(updatedUser);
      updateUserPrefs({ role: form.role, avatarColor: form.avatarColor });

      showToast('✅ Profile updated!', 'success');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      setTimeout(() => router.back(), 1200);

    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <ScreenHeader title="Edit Profile" showBack />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Avatar ──────────────────────────────────── */}
          <View style={styles.avatarSection}>
            <ImagePickerComp
              currentUrl={member?.avatarUrl}
              name={form.name}
              avatarColor={form.avatarColor}
              size={100}
              onImageSelected={handleImageSelected}
              loading={photoLoading}
            />
            <Text style={[styles.avatarHint, { color: colors.textSecondary }]}>
              Tap to change photo
            </Text>
          </View>

          {/* ── Name ────────────────────────────────────── */}
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Basic Info
            </Text>

            <Input
              label="Full Name"
              placeholder="Your name"
              value={form.name}
              onChangeText={(v) => setForm({ ...form, name: v })}
              autoCapitalize="words"
              leftIcon="👤"
              maxLength={60}
            />

            <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>
              Role in Family
            </Text>
            <View style={styles.rolesGrid}>
              {ROLES.map((r) => (
                <TouchableOpacity
                  key={r.value}
                  onPress={() => setForm({ ...form, role: r.value })}
                  style={[
                    styles.roleChip,
                    { borderColor: colors.border, backgroundColor: colors.surfaceSecond },
                    form.role === r.value && {
                      borderColor:     colors.primary,
                      backgroundColor: colors.primaryLight,
                    },
                  ]}
                  activeOpacity={0.7}
                >
                  <Text style={styles.roleEmoji}>{r.emoji}</Text>
                  <Text
                    style={[
                      styles.roleLabel,
                      { color: colors.textSecondary },
                      form.role === r.value && { color: colors.primary, fontWeight: '700' },
                    ]}
                  >
                    {r.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ── Avatar Color ─────────────────────────────── */}
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Avatar Color
            </Text>
            <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>
              Used when no profile photo is set
            </Text>
            <View style={styles.colorGrid}>
              {AVATAR_COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  onPress={() => setForm({ ...form, avatarColor: color })}
                  style={[
                    styles.colorDot,
                    { backgroundColor: color },
                    form.avatarColor === color && styles.colorDotSelected,
                  ]}
                  activeOpacity={0.8}
                >
                  {form.avatarColor === color && (
                    <Text style={styles.colorCheck}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ── Save Button ──────────────────────────────── */}
          <Button
            title="Save Changes"
            onPress={handleSave}
            loading={loading}
            icon="💾"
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

// Need to import TouchableOpacity
import { TouchableOpacity } from 'react-native';

const styles = StyleSheet.create({
  safe:  { flex: 1 },
  flex:  { flex: 1 },
  scroll: { padding: 20, gap: 16, paddingBottom: 40 },
  avatarSection: {
    alignItems:     'center',
    gap:            10,
    paddingVertical: 10,
  },
  avatarHint: { fontSize: 13 },
  card: {
    borderRadius: 20,
    padding:      20,
    gap:          14,
    borderWidth:  1,
    shadowColor:  '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity:0.06,
    shadowRadius: 8,
    elevation:    2,
  },
  cardTitle: { fontSize: 17, fontWeight: '700' },
  cardDesc:  { fontSize: 13, marginTop: -8 },
  fieldLabel:{ fontSize: 14, fontWeight: '600', marginBottom: -6 },
  rolesGrid: {
    flexDirection: 'row',
    flexWrap:      'wrap',
    gap:           10,
  },
  roleChip: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             8,
    paddingVertical:   10,
    paddingHorizontal: 14,
    borderRadius:    12,
    borderWidth:     1.5,
  },
  roleEmoji: { fontSize: 18 },
  roleLabel: { fontSize: 13, fontWeight: '500' },
  colorGrid: {
    flexDirection: 'row',
    flexWrap:      'wrap',
    gap:           14,
  },
  colorDot: {
    width:          40,
    height:         40,
    borderRadius:   20,
    alignItems:     'center',
    justifyContent: 'center',
    borderWidth:    2,
    borderColor:    'transparent',
  },
  colorDotSelected: {
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset:{ width: 0, height: 2 },
    shadowOpacity:0.3,
    shadowRadius: 4,
    elevation:    4,
  },
  colorCheck: {
    color:      '#FFFFFF',
    fontSize:   18,
    fontWeight: '800',
  },
});