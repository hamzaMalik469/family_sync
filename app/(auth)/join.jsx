import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { useRouter }    from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Colors  from '../../constants/colors';
import Button  from '../../components/common/Button';
import Input   from '../../components/common/Input';
import Toast   from '../../components/common/Toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuthStore }  from '../../store/authStore';
import { useFamilyStore} from '../../store/familyStore';
import { createFamily, joinFamilyWithCode } from '../../services/familyService';
import { getFamilyMembers }                 from '../../services/familyService';

export default function Join() {
  const router = useRouter();
  const { user, updateUserPrefs } = useAuthStore();
  const { setFamily, setMembers } = useFamilyStore();

  const [mode, setMode]             = useState(null);    // 'create' | 'join'
  const [familyName, setFamilyName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading]       = useState(false);
  const [toast, setToast]           = useState({ visible: false, message: '', type: 'error' });

  const showToast = (message, type = 'error') =>
    setToast({ visible: true, message, type });

  const handleCreate = async () => {
    if (!familyName.trim()) {
      showToast('Please enter your family name'); return;
    }
    setLoading(true);
    try {
      const family  = await createFamily({ familyName, currentUser: user });
      const members = await getFamilyMembers(family.$id);
      setFamily(family);
      setMembers(members);
      updateUserPrefs({ familyId: family.$id });
      router.replace('/(tabs)');
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!inviteCode.trim()) {
      showToast('Please enter the invite code'); return;
    }
    setLoading(true);
    try {
      const family  = await joinFamilyWithCode({ inviteCode, currentUser: user });
      const members = await getFamilyMembers(family.$id);
      setFamily(family);
      setMembers(members);
      updateUserPrefs({ familyId: family.$id });
      router.replace('/(tabs)');
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <LoadingSpinner
        fullScreen
        message={mode === 'create' ? 'Creating your family home...' : 'Joining family...'}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          {/* <Text style={styles.wave}>👋</Text> */}
          <Text style={styles.title}>
            Welcome, {user?.name?.split(' ')[0] || 'there'}!
          </Text>
          <Text style={styles.subtitle}>
            Set up your family home to get started
          </Text>
        </View>

        {/* Mode selection */}
        {!mode && (
          <View style={styles.modeContainer}>
            <TouchableOpacity
              style={styles.modeCard}
              onPress={() => setMode('create')}
              activeOpacity={0.85}
            >
              <Text style={styles.modeEmoji}>🏠</Text>
              <Text style={styles.modeTitle}>Create Family Home</Text>
              <Text style={styles.modeDesc}>
                Start fresh and invite your family members
              </Text>
              <View style={styles.modeArrow}>
                <Text style={styles.modeArrowText}>Get Started →</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modeCard, styles.modeCardSecondary]}
              onPress={() => setMode('join')}
              activeOpacity={0.85}
            >
              <Text style={styles.modeEmoji}>🔗</Text>
              <Text style={styles.modeTitle}>Join Existing Family</Text>
              <Text style={styles.modeDesc}>
                Enter an invite code shared by your family admin
              </Text>
              <View style={[styles.modeArrow, styles.modeArrowSecondary]}>
                <Text style={[styles.modeArrowText, styles.modeArrowTextSecondary]}>
                  Enter Code →
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Create Form */}
        {mode === 'create' && (
          <View style={styles.formCard}>
            <TouchableOpacity onPress={() => setMode(null)} style={styles.backBtn}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>

            <Text style={styles.formTitle}>Name Your Family Home</Text>
            <Text style={styles.formDesc}>
              This is how your family will appear in the app
            </Text>

            <Input
              label="Family Name"
              placeholder="e.g. Smith Family"
              value={familyName}
              onChangeText={setFamilyName}
              autoCapitalize="words"
              leftIcon="🏠"
              maxLength={50}
            />

            <Button
              title="Create Family Home 🏠"
              onPress={handleCreate}
              loading={loading}
            />
          </View>
        )}

        {/* Join Form */}
        {mode === 'join' && (
          <View style={styles.formCard}>
            <TouchableOpacity onPress={() => setMode(null)} style={styles.backBtn}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>

            <Text style={styles.formTitle}>Enter Invite Code</Text>
            <Text style={styles.formDesc}>
              Ask your family admin to share the 6-character code
            </Text>

            <Input
              label="Invite Code"
              placeholder="e.g. A3K9M2"
              value={inviteCode}
              onChangeText={(v) => setInviteCode(v.toUpperCase())}
              autoCapitalize="characters"
              leftIcon="🔗"
              maxLength={7}
            />

            <Button
              title="Join Family →"
              onPress={handleJoin}
              loading={loading}
            />
          </View>
        )}
      </ScrollView>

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
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },
  header: { alignItems: 'center', paddingVertical: 40, gap: 8 },
  wave:     { fontSize: 56 },
  title:    { fontSize: 26, fontWeight: '800', color: Colors.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: 15, color: Colors.textSecondary, textAlign: 'center' },
  modeContainer: { gap: 16 },
  modeCard: {
    backgroundColor: Colors.primary,
    borderRadius:    24,
    padding:         24,
    gap:             8,
  },
  modeCardSecondary: {
    backgroundColor: Colors.surface,
    borderWidth:     2,
    borderColor:     Colors.border,
  },
  modeEmoji: { fontSize: 40 },
  modeTitle: { fontSize: 20, fontWeight: '800', color: Colors.textWhite },
  modeDesc:  { fontSize: 14, color: 'rgba(255,255,255,0.85)', lineHeight: 20 },
  modeArrow: {
    alignSelf:    'flex-start',
    marginTop:    8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10,
    paddingVertical:   8,
    paddingHorizontal: 14,
  },
  modeArrowSecondary: {
    backgroundColor: Colors.primaryLight,
  },
  modeArrowText: { fontSize: 13, fontWeight: '700', color: Colors.textWhite },
  modeArrowTextSecondary: { color: Colors.primary },
  formCard: {
    backgroundColor: Colors.surface,
    borderRadius:    24,
    padding:         24,
    gap:             12,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.08,
    shadowRadius:    12,
    elevation:       4,
  },
  backBtn:  { alignSelf: 'flex-start' },
  backText: { fontSize: 15, color: Colors.primary, fontWeight: '600' },
  formTitle: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary },
  formDesc:  { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
});