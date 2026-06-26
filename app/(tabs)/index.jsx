import { useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore }   from '../../store/authStore';
import { useColors } from '../../context/ThemeContext';
import { useFamilyStore } from '../../store/familyStore';
import { useListStore }   from '../../store/listStore';
import { useNotificationStore } from '../../store/notificationStore';
import { getFamily, getFamilyMembers } from '../../services/familyService';
import { getFamilyLists }              from '../../services/listService';
import { getFamilyNotifications }      from '../../services/notificationService';
import { useMembersRealtime, useNotificationsRealtime } from '../../hooks/useRealtime';
import Colors       from '../../constants/colors';
import Avatar       from '../../components/common/Avatar';
import ProgressBar  from '../../components/common/ProgressBar';
import Badge        from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState   from '../../components/common/EmptyState';

export default function Home() {
  const router = useRouter();
  const colors = useColors();
  const { user }    = useAuthStore();
  const {
    family, members, isLoading: familyLoading,
    setFamily, setMembers, setLoading: setFamilyLoading,
  } = useFamilyStore();
  const { lists, setLists, isLoading: listsLoading, setLoading: setListsLoading } = useListStore();
  const { setNotifications } = useNotificationStore();

  const familyId = user?.prefs?.familyId;

  // Realtime subscriptions
  useMembersRealtime(familyId);
  useNotificationsRealtime(familyId);

  const loadData = useCallback(async () => {
    if (!familyId) return;
    try {
      setFamilyLoading(true);
      setListsLoading(true);

      const [familyData, membersData, listsData, notifsData] = await Promise.all([
        getFamily(familyId),
        getFamilyMembers(familyId),
        getFamilyLists(familyId),
        getFamilyNotifications(familyId),
      ]);

      setFamily(familyData);
      setMembers(membersData);
      setLists(listsData);
      setNotifications(notifsData, user?.$id);
    } catch (err) {
      console.error('Home load error:', err.message);
    } finally {
      setFamilyLoading(false);
      setListsLoading(false);
    }
  }, [familyId, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isLoading = familyLoading || listsLoading;
  const hour      = new Date().getHours();
  const greeting  = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] || 'there';

  if (isLoading && !family) {
    return <LoadingSpinner fullScreen message="Loading your family home..." />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadData} tintColor={Colors.primary} />
        }
      >
        {/* ── Header ──────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>{greeting}, {firstName}! 👋</Text>
            <Text style={styles.familyName}>{family?.name || 'Family Home'}</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/notifications')}
            style={styles.bellBtn}
          >
            <Text style={styles.bellIcon}>🔔</Text>
          </TouchableOpacity>
        </View>

        {/* ── Family Members ───────────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Family Members</Text>
            <TouchableOpacity onPress={() => router.push('/members/manage')}>
              <Text style={styles.sectionAction}>+ Invite</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.membersRow}
          >
            {members.map((member) => (
              <View key={member.$id} style={styles.memberItem}>
                <Avatar
                  name={member.name}
                  color={member.avatarColor}
                  avatarUrl={member.avatarUrl}
                  size={52}
                  showOnline
                  isOnline={member.isOnline}
                />
                <Text style={styles.memberName} numberOfLines={1}>
                  {member.userId === user?.$id ? 'You' : member.name.split(' ')[0]}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* ── Lists ────────────────────────────────────── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Shared Lists</Text>
          </View>

          {lists.length === 0 ? (
            <EmptyState
              emoji="📋"
              title="No lists yet"
              message="Create your first shared list to start organizing together"
              actionLabel="+ Create a List"
              onAction={() => router.push('/list/create')}
            />
          ) : (
            <View style={styles.listCards}>
              {lists.map((list) => {
                const progress =
                  list.totalItems > 0
                    ? Math.round((list.takenItems / list.totalItems) * 100)
                    : 0;

                return (
                  <TouchableOpacity
                    key={list.$id}
                    style={styles.listCard}
                    onPress={() => router.push(`/list/${list.$id}`)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.listCardLeft}>
                      <View
                        style={[
                          styles.listIcon,
                          { backgroundColor: list.color + '22' },
                        ]}
                      >
                        <Text style={styles.listEmoji}>{list.icon}</Text>
                      </View>
                      <View style={styles.listInfo}>
                        <Text style={styles.listName} numberOfLines={1}>
                          {list.name}
                        </Text>
                        <Text style={styles.listMeta}>
                          {list.totalItems} items · {list.takenItems} taken
                        </Text>
                        <ProgressBar
                          progress={progress}
                          height={6}
                          style={styles.listProgress}
                        />
                      </View>
                    </View>
                    <Text style={styles.listArrow}>›</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* ── FAB ──────────────────────────────────────── */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/list/create')}
        activeOpacity={0.85}
      >
        <Text style={styles.fabText}>+ New List</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:     { flex: 1, backgroundColor: Colors.background },
  scroll:   { flex: 1, backgroundColor: Colors.background },
  header:   {
    flexDirection:     'row',
    alignItems:        'center',
    justifyContent:    'space-between',
    paddingHorizontal: 20,
    paddingTop:        16,
    paddingBottom:     8,
  },
  headerLeft: { flex: 1 },
  greeting:   { fontSize: 15, color: Colors.textSecondary, fontWeight: '500' },
  familyName: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary, marginTop: 2 },
  bellBtn:    { padding: 8 },
  bellIcon:   { fontSize: 26 },
  section:    { paddingHorizontal: 20, paddingTop: 20 },
  sectionHeader: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
    marginBottom:   14,
  },
  sectionTitle:  { fontSize: 17, fontWeight: '700', color: Colors.textPrimary },
  sectionAction: { fontSize: 14, color: Colors.primary, fontWeight: '600' },
  membersRow: { gap: 16, paddingVertical: 4, paddingRight: 4 },
  memberItem: { alignItems: 'center', gap: 6, width: 60 },
  memberName: { fontSize: 11, color: Colors.textSecondary, textAlign: 'center', fontWeight: '600' },
  listCards:  { gap: 12 },
  listCard: {
    backgroundColor:  Colors.card,
    borderRadius:     16,
    padding:          16,
    flexDirection:    'row',
    alignItems:       'center',
    shadowColor:      '#000',
    shadowOffset:     { width: 0, height: 1 },
    shadowOpacity:    0.06,
    shadowRadius:     6,
    elevation:        2,
  },
  listCardLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  listIcon: {
    width:          52,
    height:         52,
    borderRadius:   14,
    alignItems:     'center',
    justifyContent: 'center',
  },
  listEmoji:    { fontSize: 26 },
  listInfo:     { flex: 1, gap: 4 },
  listName:     { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  listMeta:     { fontSize: 12, color: Colors.textSecondary },
  listProgress: { marginTop: 2 },
  listArrow:    { fontSize: 24, color: Colors.textMuted },
  bottomSpace:  { height: 100 },
  fab: {
    position:        'absolute',
    bottom:          20,
    right:           20,
    backgroundColor: Colors.primary,
    borderRadius:    20,
    paddingVertical:   14,
    paddingHorizontal: 22,
    shadowColor:     Colors.primary,
    shadowOffset:    { width: 0, height: 4 },
    shadowOpacity:   0.35,
    shadowRadius:    10,
    elevation:       8,
  },
  fabText: { color: Colors.textWhite, fontSize: 15, fontWeight: '700' },
});