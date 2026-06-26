import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Share,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { SafeAreaView }   from 'react-native-safe-area-context';
import { useRouter }      from 'expo-router';
import * as Clipboard     from 'expo-clipboard';
import * as Haptics       from 'expo-haptics';

import { useAuthStore }   from '../../store/authStore';
import { useFamilyStore } from '../../store/familyStore';
import {
  getFamilyMembers,
  removeMember,
  regenerateInviteCode,
} from '../../services/familyService';

import { useColors }      from '../../context/ThemeContext';
import ScreenHeader       from '../../components/common/ScreenHeader';
import MemberCard         from '../../components/members/MemberCard';
import LoadingSpinner     from '../../components/common/LoadingSpinner';
import Toast              from '../../components/common/Toast';
import { formatInviteCode } from '../../utils/generateCode';

export default function ManageMembers() {
  const router  = useRouter();
  const colors  = useColors();
  const { user }    = useAuthStore();
  const {
    family, members,
    setMembers, removeMember: storeRemoveMember,
    updateInviteCode,
  } = useFamilyStore();

  const [isLoading, setIsLoading]       = useState(false);
  const [regenLoading, setRegenLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });

  const isAdmin    = family?.adminId === user?.$id;
  const inviteCode = family?.inviteCode || '';

  const showToast = (message, type = 'info') =>
    setToast({ visible: true, message, type });

  // ── Load members ─────────────────────────────────────────────
  const loadMembers = useCallback(async () => {
    if (!family?.$id) return;
    setIsLoading(true);
    try {
      const data = await getFamilyMembers(family.$id);
      setMembers(data);
    } catch {
      showToast('Failed to load members', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [family?.$id]);

  useEffect(() => { loadMembers(); }, [loadMembers]);

  // ── Copy invite code ─────────────────────────────────────────
  const handleCopyCode = async () => {
    Haptics.selectionAsync();
    await Clipboard.setStringAsync(inviteCode);
    showToast('Invite code copied! 📋', 'success');
  };

  // ── Share invite code ────────────────────────────────────────
  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join our family on FamilySync! 🏠\n\nUse invite code: ${formatInviteCode(inviteCode)}\n\nDownload FamilySync and enter this code to join.`,
        title:   'Join FamilySync Family',
      });
    } catch {}
  };

  // ── Regenerate code ──────────────────────────────────────────
  const handleRegenCode = async () => {
    setRegenLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const updated = await regenerateInviteCode(family.$id);
      updateInviteCode(updated.inviteCode, updated.codeExpiry);
      showToast('✅ New invite code generated!', 'success');
    } catch {
      showToast('Failed to regenerate code', 'error');
    } finally {
      setRegenLoading(false);
    }
  };

  // ── Remove member ────────────────────────────────────────────
  const handleRemoveMember = async (member) => {
    try {
      await removeMember(member.$id, family.$id);
      storeRemoveMember(member.$id);
      showToast(`${member.name} removed from family`, 'info');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      showToast(err.message || 'Failed to remove member', 'error');
    }
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <ScreenHeader
        title="Family Members"
        subtitle={`${members.length} member${members.length !== 1 ? 's' : ''}`}
        showBack
      />

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={loadMembers}
            tintColor={colors.primary}
          />
        }
      >
        {/* ── Members List ──────────────────────────────── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            MEMBERS ({members.length})
          </Text>

          {isLoading ? (
            <LoadingSpinner message="Loading members..." />
          ) : (
            <View style={styles.membersList}>
              {members.map((member) => (
                <MemberCard
                  key={member.$id}
                  member={member}
                  isCurrentUser={member.userId === user?.$id}
                  isAdmin={member.userId === family?.adminId}
                  currentUserIsAdmin={isAdmin}
                  onRemove={handleRemoveMember}
                />
              ))}
            </View>
          )}
        </View>

        {/* ── Invite Code (Admin only) ──────────────────── */}
        {isAdmin && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              INVITE CODE
            </Text>

            <View style={[styles.inviteCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {/* Code display */}
              <TouchableOpacity
                style={[styles.codeBox, { backgroundColor: colors.primaryLight }]}
                onPress={handleCopyCode}
                activeOpacity={0.75}
              >
                <Text style={[styles.codeText, { color: colors.primary }]}>
                  {formatInviteCode(inviteCode)}
                </Text>
                <Text style={[styles.codeTapHint, { color: colors.textSecondary }]}>
                  Tap to copy 📋
                </Text>
              </TouchableOpacity>

              {/* Expiry */}
              <Text style={[styles.codeExpiry, { color: colors.textMuted }]}>
                🕐 Expires in 48 hours after generation
              </Text>

              {/* Action buttons */}
              <View style={styles.codeActions}>
                <TouchableOpacity
                  style={[
                    styles.codeActionBtn,
                    { backgroundColor: colors.primary },
                  ]}
                  onPress={handleShare}
                  activeOpacity={0.8}
                >
                  <Text style={styles.codeActionText}>📤 Share</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.codeActionBtn,
                    { backgroundColor: colors.surfaceSecond, borderWidth: 1, borderColor: colors.border },
                  ]}
                  onPress={handleRegenCode}
                  disabled={regenLoading}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.codeActionText, { color: colors.textPrimary }]}>
                    {regenLoading ? '⏳ Generating...' : '🔄 New Code'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Instructions */}
              <View style={[styles.instructionBox, { backgroundColor: colors.warningLight }]}>
                <Text style={[styles.instructionText, { color: colors.textSecondary }]}>
                  📱 Share this code with family members. They enter it when joining FamilySync to connect to your family home.
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* ── Family Info ──────────────────────────────── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            FAMILY INFO
          </Text>
          <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Family Name</Text>
              <Text style={[styles.infoValue, { color: colors.textPrimary }]}>{family?.name}</Text>
            </View>
            <View style={[styles.infoDivider, { backgroundColor: colors.border }]} />
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Total Members</Text>
              <Text style={[styles.infoValue, { color: colors.textPrimary }]}>{members.length}</Text>
            </View>
            <View style={[styles.infoDivider, { backgroundColor: colors.border }]} />
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Admin</Text>
              <Text style={[styles.infoValue, { color: colors.textPrimary }]}>
                {members.find((m) => m.userId === family?.adminId)?.name || 'Unknown'}
              </Text>
            </View>
          </View>
        </View>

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
  content: { padding: 20, gap: 8 },
  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize:      11,
    fontWeight:    '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom:  10,
  },
  membersList: { gap: 10 },

  // ── Invite Card ──────────────────────────────────────────────
  inviteCard: {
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
  codeBox: {
    borderRadius:   16,
    paddingVertical:  20,
    paddingHorizontal: 24,
    alignItems:     'center',
    gap:            6,
  },
  codeText: {
    fontSize:      36,
    fontWeight:    '900',
    letterSpacing: 8,
  },
  codeTapHint: {
    fontSize:  13,
    marginTop: 4,
  },
  codeExpiry: {
    fontSize:  12,
    textAlign: 'center',
  },
  codeActions: {
    flexDirection: 'row',
    gap:           10,
  },
  codeActionBtn: {
    flex:           1,
    paddingVertical: 14,
    borderRadius:   14,
    alignItems:     'center',
  },
  codeActionText: {
    fontSize:   14,
    fontWeight: '700',
    color:      '#FFFFFF',
  },
  instructionBox: {
    borderRadius: 12,
    padding:      14,
  },
  instructionText: {
    fontSize:  13,
    lineHeight: 20,
  },

  // ── Info Card ─────────────────────────────────────────────────
  infoCard: {
    borderRadius: 16,
    padding:      16,
    borderWidth:  1,
    shadowColor:  '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity:0.05,
    shadowRadius: 4,
    elevation:    1,
  },
  infoRow: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    paddingVertical: 12,
  },
  infoLabel: { fontSize: 14 },
  infoValue: { fontSize: 14, fontWeight: '600' },
  infoDivider: { height: 1 },
});