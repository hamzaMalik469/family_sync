import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useColors } from '../../context/ThemeContext';
import Avatar        from '../common/Avatar';
import { timeAgo }   from '../../utils/formatDate';

const MemberCard = ({
  member,
  isCurrentUser = false,
  isAdmin       = false,
  currentUserIsAdmin = false,
  onRemove,
}) => {
  const colors = useColors();

  const handleRemove = () => {
    Alert.alert(
      'Remove Member',
      `Remove ${member.name} from the family? They will lose access to all shared lists.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text:    'Remove',
          style:   'destructive',
          onPress: () => onRemove?.(member),
        },
      ]
    );
  };

  const ROLE_LABELS = {
    parent:      '👨‍👩‍👧 Parent',
    child:       '🧒 Child',
    grandparent: '👴 Grandparent',
    other:       '👤 Member',
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor:     colors.border,
        },
        isCurrentUser && {
          borderColor:  colors.primary,
          borderWidth:  2,
        },
      ]}
    >
      {/* Left section */}
      <Avatar
        name={member.name}
        color={member.avatarColor}
        avatarUrl={member.avatarUrl}
        size={52}
        showOnline
        isOnline={member.isOnline}
      />

      {/* Info */}
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, { color: colors.textPrimary }]}>
            {member.name}
          </Text>
          {isAdmin && (
            <View style={[styles.adminBadge, { backgroundColor: colors.warning + '22' }]}>
              <Text style={[styles.adminText, { color: colors.warning }]}>
                👑 Admin
              </Text>
            </View>
          )}
          {isCurrentUser && (
            <View style={[styles.youBadge, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.youText, { color: colors.primary }]}>You</Text>
            </View>
          )}
        </View>

        <Text style={[styles.role, { color: colors.textSecondary }]}>
          {ROLE_LABELS[member.role] || '👤 Member'}
        </Text>

        <Text style={[styles.meta, { color: colors.textMuted }]}>
          {member.isOnline
            ? '🟢 Online now'
            : member.lastSeen
              ? `Last seen ${timeAgo(member.lastSeen)}`
              : `Joined ${timeAgo(member.joinedAt)}`
          }
        </Text>
      </View>

      {/* Remove button (admin only, not for self or other admins) */}
      {currentUserIsAdmin && !isCurrentUser && !isAdmin && (
        <TouchableOpacity
          onPress={handleRemove}
          style={[styles.removeBtn, { backgroundColor: colors.dangerLight }]}
          activeOpacity={0.7}
        >
          <Text style={[styles.removeBtnText, { color: colors.danger }]}>
            Remove
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           14,
    padding:       16,
    borderRadius:  16,
    borderWidth:   1,
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius:  4,
    elevation:     1,
  },
  info: {
    flex: 1,
    gap:  4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
    flexWrap:      'wrap',
  },
  name: {
    fontSize:   16,
    fontWeight: '700',
  },
  adminBadge: {
    borderRadius:    8,
    paddingVertical:   3,
    paddingHorizontal: 8,
  },
  adminText: {
    fontSize:   11,
    fontWeight: '700',
  },
  youBadge: {
    borderRadius:    8,
    paddingVertical:   3,
    paddingHorizontal: 8,
  },
  youText: {
    fontSize:   11,
    fontWeight: '700',
  },
  role: {
    fontSize:   13,
    fontWeight: '500',
  },
  meta: {
    fontSize: 12,
  },
  removeBtn: {
    paddingVertical:   8,
    paddingHorizontal: 14,
    borderRadius:      10,
  },
  removeBtnText: {
    fontSize:   13,
    fontWeight: '700',
  },
});

export default MemberCard;