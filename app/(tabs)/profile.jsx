import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter }    from 'expo-router';
import * as Clipboard   from 'expo-clipboard';
import * as Haptics     from 'expo-haptics';

import { useAuthStore }   from '../../store/authStore';
import { useFamilyStore } from '../../store/familyStore';
import { useNotificationStore } from '../../store/notificationStore';
import { useAuth }        from '../../hooks/useAuth';
import { leaveFamily }    from '../../services/familyService';
import { clearAllNotifications } from '../../services/pushService';

import { useColors, useTheme } from '../../context/ThemeContext';
import Avatar      from '../../components/common/Avatar';
import Toast       from '../../components/common/Toast';
import ThemeToggle from '../../components/common/ThemeToggle';
import { formatInviteCode } from '../../utils/generateCode';

export default function Profile() {
  const router  = useRouter();
  const colors  = useColors();
  const { isDark } = useTheme();

  const { user }    = useAuthStore();
  const { family, members, clearFamily, updateInviteCode } = useFamilyStore();
  const { clearNotifications } = useNotificationStore();
  const { logout }  = useAuth();

  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });

  const showToast = (message, type = 'info') =>
    setToast({ visible: true, message, type });

  const prefs   = user?.prefs || {};
  const isAdmin = family?.adminId === user?.$id;
  const member  = members.find((m) => m.userId === user?.$id);

  // ── Copy invite code ─────────────────────────────────────────
  const handleCopyCode = async () => {
    if (!family?.inviteCode) return;
    await Clipboard.setStringAsync(family.inviteCode);
    Haptics.selectionAsync();
    showToast('Invite code copied! 📋', 'success');
  };

  // ── Logout ───────────────────────────────────────────────────
  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text:    'Sign Out',
        style:   'destructive',
        onPress: async () => {
          await clearAllNotifications();
          clearNotifications();
          logout();
        },
      },
    ]);
  };

  // ── Leave family ─────────────────────────────────────────────
  const handleLeaveFamily = () => {
    if (isAdmin) {
      Alert.alert(
        'Cannot Leave',
        'You are the admin. Transfer admin role or delete the family first.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Leave Family',
      `Leave "${family?.name}"? You will lose access to all shared lists.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text:    'Leave',
          style:   'destructive',
          onPress: async () => {
            try {
              await leaveFamily(family.$id, user.$id);
              clearFamily();
              router.replace('/(auth)/join');
            } catch (err) {
              showToast(err.message || 'Failed to leave family', 'error');
            }
          },
        },
      ]
    );
  };

  // ── Section builder ──────────────────────────────────────────
  const SectionCard = ({ title, children }) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
        {title}
      </Text>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {children}
      </View>
    </View>
  );

  const ActionRow = ({ label, value, onPress, danger = false, rightElement }) => (
    <TouchableOpacity
      style={[styles.actionRow, { borderBottomColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.actionLabel, danger && { color: colors.danger }, { color: danger ? colors.danger : colors.textPrimary }]}>
        {label}
      </Text>
      <View style={styles.actionRight}>
        {value ? (
          <Text style={[styles.actionValue, { color: colors.textSecondary }]}>{value}</Text>
        ) : null}
        {rightElement || (
          <Text style={[styles.actionArrow, { color: colors.textMuted }]}>›</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >

        {/* ── Profile Header ─────────────────────────── */}
        <View style={[styles.profileHeader, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <TouchableOpacity
            onPress={() => router.push('/profile/edit')}
            activeOpacity={0.85}
          >
            <Avatar
              name={user?.name || ''}
              color={prefs.avatarColor || '#4A90E2'}
              avatarUrl={member?.avatarUrl}
              size={84}
            />
            <View style={[styles.editBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.editBadgeText}>✏️</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.profileInfo}>
            <Text style={[styles.userName, { color: colors.textPrimary }]}>
              {user?.name}
            </Text>
            <Text style={[styles.userEmail, { color: colors.textSecondary }]}>
              {user?.email}
            </Text>
            <View style={[styles.roleTag, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.roleText, { color: colors.primary }]}>
                {prefs.role || 'Member'} · {family?.name || 'No Family'}
              </Text>
            </View>
          </View>
        </View>

        {/* ── Family Section ──────────────────────────── */}
        {family && (
          <SectionCard title="👨‍👩‍👧  FAMILY HOME">
            <ActionRow
              label="👥  Manage Members"
              value={`${members.length} members`}
              onPress={() => router.push('/members/manage')}
            />
            {isAdmin && (
              <ActionRow
                label="🔗  Invite Code"
                value={formatInviteCode(family.inviteCode || '')}
                onPress={handleCopyCode}
              />
            )}
          </SectionCard>
        )}

        {/* ── Account Section ─────────────────────────── */}
        <SectionCard title="👤  ACCOUNT">
          <ActionRow
            label="✏️  Edit Profile"
            onPress={() => router.push('/profile/edit')}
          />
          <ActionRow
            label="🔒  Change Password"
            onPress={() => router.push('/profile/change-password')}
          />
          <ActionRow
            label="📧  Email"
            value={user?.email}
            onPress={() => {}}
          />
        </SectionCard>

        {/* ── Preferences Section ─────────────────────── */}
        <SectionCard title="⚙️  PREFERENCES">
          <View style={[styles.actionRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.actionLabel, { color: colors.textPrimary }]}>
              {isDark ? '🌙  Dark Mode' : '☀️  Light Mode'}
            </Text>
            <ThemeToggle size={34} />
          </View>
        </SectionCard>

        {/* ── Danger Zone ─────────────────────────────── */}
        <SectionCard title="⚠️  DANGER ZONE">
          {family && !isAdmin && (
            <ActionRow
              label="🚪  Leave Family"
              onPress={handleLeaveFamily}
              danger
            />
          )}
          <TouchableOpacity
            style={[styles.logoutBtn, { backgroundColor: colors.dangerLight }]}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Text style={[styles.logoutText, { color: colors.danger }]}>
              🚪  Sign Out
            </Text>
          </TouchableOpacity>
        </SectionCard>

        {/* ── Version ─────────────────────────────────── */}
        <Text style={[styles.version, { color: colors.textMuted }]}>
          FamilySync v1.0.0 · Built with ❤️
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>

      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast((t) => ({ ...t, visible: false }))}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1 },
  scroll:  { flex: 1 },
  content: { padding: 20, gap: 4 },

  // ── Profile Header ────────────────────────────────────────────
  profileHeader: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            16,
    padding:        20,
    borderRadius:   20,
    borderWidth:    1,
    marginBottom:   16,
    shadowColor:    '#000',
    shadowOffset:   { width: 0, height: 2 },
    shadowOpacity:  0.06,
    shadowRadius:   8,
    elevation:      2,
  },
  editBadge: {
    position:       'absolute',
    bottom:         0,
    right:          0,
    width:          26,
    height:         26,
    borderRadius:   13,
    alignItems:     'center',
    justifyContent: 'center',
    borderWidth:    2,
    borderColor:    '#FFFFFF',
  },
  editBadgeText: { fontSize: 12 },
  profileInfo: { flex: 1, gap: 6 },
  userName:    { fontSize: 20, fontWeight: '800' },
  userEmail:   { fontSize: 13 },
  roleTag: {
    alignSelf:       'flex-start',
    borderRadius:    10,
    paddingVertical:   4,
    paddingHorizontal: 10,
  },
  roleText: { fontSize: 12, fontWeight: '600' },

  // ── Section ───────────────────────────────────────────────────
  section:      { marginBottom: 16 },
  sectionTitle: {
    fontSize:      11,
    fontWeight:    '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom:  8,
    marginLeft:    4,
  },
  card: {
    borderRadius: 16,
    borderWidth:  1,
    overflow:     'hidden',
    shadowColor:  '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity:0.05,
    shadowRadius: 4,
    elevation:    1,
  },

  // ── Action Row ────────────────────────────────────────────────
  actionRow: {
    flexDirection:   'row',
    alignItems:      'center',
    justifyContent:  'space-between',
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  actionLabel: { fontSize: 15, fontWeight: '500' },
  actionRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actionValue: { fontSize: 14 },
  actionArrow: { fontSize: 22 },

  // ── Logout ────────────────────────────────────────────────────
  logoutBtn: {
    margin:         12,
    paddingVertical: 14,
    borderRadius:   12,
    alignItems:     'center',
  },
  logoutText: { fontSize: 15, fontWeight: '700' },

  // ── Version ───────────────────────────────────────────────────
  version: { fontSize: 12, textAlign: 'center', marginTop: 8 },
});