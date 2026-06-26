import { useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore }         from '../../store/authStore';
import { useFamilyStore }       from '../../store/familyStore';
import { useNotifications }     from '../../hooks/useNotifications';
import { useNotificationsRealtime } from '../../hooks/useRealtime';
import Colors   from '../../constants/colors';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { timeAgo, smartDate } from '../../utils/formatDate';

const NOTIF_ICONS = {
  item_added:    '➕',
  item_taken:    '✅',
  item_removed:  '🗑️',
  list_complete: '🎉',
  member_joined: '👋',
  member_left:   '👋',
};

export default function Notifications() {
  const { user }   = useAuthStore();
  const { family } = useFamilyStore();
  const {
    notifications, unreadCount, isLoading,
    fetchNotifications, readNotification, readAll,
  } = useNotifications();

  useNotificationsRealtime(family?.$id);

  useEffect(() => {
    if (family?.$id) fetchNotifications(family.$id);
  }, [family?.$id]);

  const isUnread = (notif) => !notif.readBy?.includes(user?.$id);

  const renderNotif = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, isUnread(item) && styles.cardUnread]}
      onPress={() => readNotification(item)}
      activeOpacity={0.75}
    >
      {isUnread(item) && <View style={styles.unreadBar} />}
      <View style={styles.iconBox}>
        <Text style={styles.icon}>
          {NOTIF_ICONS[item.type] || 'ℹ️'}
        </Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.message}>{item.message}</Text>
        <Text style={styles.time}>{timeAgo(item.$createdAt)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Notifications</Text>
          {unreadCount > 0 && (
            <Text style={styles.unreadCount}>
              {unreadCount} unread
            </Text>
          )}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity
            onPress={() => readAll(family?.$id)}
            style={styles.markAllBtn}
          >
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {isLoading && notifications.length === 0 ? (
        <LoadingSpinner fullScreen message="Loading notifications..." />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.$id}
          renderItem={renderNotif}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={() => fetchNotifications(family?.$id)}
              tintColor={Colors.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              emoji="🔔"
              title="All caught up!"
              message="No notifications yet. Family activity will appear here."
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: Colors.background },
  header:  {
    flexDirection:     'row',
    alignItems:        'flex-end',
    justifyContent:    'space-between',
    paddingHorizontal: 20,
    paddingVertical:   16,
  },
  title:       { fontSize: 24, fontWeight: '800', color: Colors.textPrimary },
  unreadCount: { fontSize: 13, color: Colors.primary, fontWeight: '600', marginTop: 2 },
  markAllBtn:  {
    backgroundColor: Colors.primaryLight,
    borderRadius:    10,
    paddingVertical:   8,
    paddingHorizontal: 12,
  },
  markAllText:  { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  listContent:  { paddingHorizontal: 20, paddingBottom: 100, gap: 10 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius:    16,
    padding:         14,
    flexDirection:   'row',
    alignItems:      'center',
    gap:             12,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 1 },
    shadowOpacity:   0.05,
    shadowRadius:    4,
    elevation:       1,
    overflow:        'hidden',
  },
  cardUnread: {
    backgroundColor: Colors.primaryLight,
  },
  unreadBar: {
    position: 'absolute',
    left:     0, top: 0, bottom: 0,
    width:    4,
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  iconBox: {
    width:          44,
    height:         44,
    borderRadius:   12,
    backgroundColor: Colors.border,
    alignItems:     'center',
    justifyContent: 'center',
  },
  icon:    { fontSize: 22 },
  content: { flex: 1 },
  message: { fontSize: 14, color: Colors.textPrimary, fontWeight: '500', lineHeight: 20 },
  time:    { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
});