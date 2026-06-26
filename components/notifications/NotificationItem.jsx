import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Colors  from '../../constants/colors';
import { timeAgo } from '../../utils/formatDate';

const NOTIF_CONFIG = {
  item_added:    { emoji: '➕', color: Colors.primary,  bg: Colors.primaryLight  },
  item_taken:    { emoji: '✅', color: Colors.success,  bg: Colors.successLight  },
  item_removed:  { emoji: '🗑️', color: Colors.danger,   bg: Colors.dangerLight   },
  list_complete: { emoji: '🎉', color: Colors.warning,  bg: Colors.warningLight  },
  member_joined: { emoji: '👋', color: Colors.primary,  bg: Colors.primaryLight  },
  member_left:   { emoji: '👋', color: Colors.textMuted,bg: Colors.surfaceSecond },
};

const NotificationItem = ({ notification, currentUserId, onPress }) => {
  const isUnread = !notification.readBy?.includes(currentUserId);
  const config   = NOTIF_CONFIG[notification.type] || {
    emoji: 'ℹ️',
    color: Colors.primary,
    bg:    Colors.primaryLight,
  };

  return (
    <TouchableOpacity
      style={[styles.card, isUnread && styles.cardUnread]}
      onPress={() => onPress?.(notification)}
      activeOpacity={0.75}
    >
      {/* Unread bar */}
      {isUnread && (
        <View style={[styles.unreadBar, { backgroundColor: config.color }]} />
      )}

      {/* Icon */}
      <View style={[styles.iconBox, { backgroundColor: config.bg }]}>
        <Text style={styles.icon}>{config.emoji}</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.message} numberOfLines={2}>
          {notification.message}
        </Text>
        <Text style={styles.time}>{timeAgo(notification.$createdAt)}</Text>
      </View>

      {/* Unread dot */}
      {isUnread && (
        <View style={[styles.unreadDot, { backgroundColor: config.color }]} />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             12,
    backgroundColor: Colors.surface,
    borderRadius:    16,
    padding:         14,
    overflow:        'hidden',
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 1 },
    shadowOpacity:   0.05,
    shadowRadius:    4,
    elevation:       1,
  },
  cardUnread: {
    backgroundColor: Colors.primaryLight + '80',
  },
  unreadBar: {
    position:     'absolute',
    left:         0,
    top:          0,
    bottom:       0,
    width:        4,
    borderRadius: 4,
  },
  iconBox: {
    width:          44,
    height:         44,
    borderRadius:   14,
    alignItems:     'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 22,
  },
  content: {
    flex: 1,
    gap:  4,
  },
  message: {
    fontSize:   14,
    fontWeight: '500',
    color:      Colors.textPrimary,
    lineHeight: 20,
  },
  time: {
    fontSize: 12,
    color:    Colors.textMuted,
  },
  unreadDot: {
    width:        8,
    height:       8,
    borderRadius: 4,
  },
});

export default NotificationItem;