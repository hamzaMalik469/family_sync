import { useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, RefreshControl,
} from 'react-native';
import { useRouter }  from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore }  from '../../store/authStore';
import { useListStore }  from '../../store/listStore';
import { getFamilyLists } from '../../services/listService';
import Colors      from '../../constants/colors';
import ProgressBar from '../../components/common/ProgressBar';
import EmptyState  from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function Lists() {
  const router = useRouter();
  const { user }  = useAuthStore();
  const { lists, setLists, isLoading, setLoading } = useListStore();
  const familyId  = user?.prefs?.familyId;

  const fetchLists = async () => {
    if (!familyId) return;
    setLoading(true);
    try {
      const data = await getFamilyLists(familyId);
      setLists(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLists(); }, [familyId]);

  const renderList = ({ item }) => {
    const progress =
      item.totalItems > 0
        ? Math.round((item.takenItems / item.totalItems) * 100)
        : 0;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/list/${item.$id}`)}
        activeOpacity={0.8}
      >
        <View
          style={[styles.iconBox, { backgroundColor: item.color + '22' }]}
        >
          <Text style={styles.icon}>{item.icon}</Text>
        </View>

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.meta}>
            {item.totalItems} items · {item.takenItems} taken · {progress}%
          </Text>
          <ProgressBar progress={progress} height={6} style={styles.progress} />
        </View>

        <View
          style={[styles.dot, { backgroundColor: item.color }]}
        />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>All Lists</Text>
        <TouchableOpacity
          onPress={() => router.push('/list/create')}
          style={styles.createBtn}
        >
          <Text style={styles.createBtnText}>+ New</Text>
        </TouchableOpacity>
      </View>

      {isLoading && lists.length === 0 ? (
        <LoadingSpinner fullScreen message="Loading lists..." />
      ) : (
        <FlatList
          data={lists}
          keyExtractor={(item) => item.$id}
          renderItem={renderList}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={fetchLists}
              tintColor={Colors.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              emoji="📋"
              title="No lists yet"
              message="Create your first shared list to start organizing"
              actionLabel="+ Create a List"
              onAction={() => router.push('/list/create')}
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
    alignItems:        'center',
    justifyContent:    'space-between',
    paddingHorizontal: 20,
    paddingVertical:   16,
  },
  title:     { fontSize: 24, fontWeight: '800', color: Colors.textPrimary },
  createBtn: {
    backgroundColor: Colors.primary,
    borderRadius:    12,
    paddingVertical:   8,
    paddingHorizontal: 16,
  },
  createBtnText: { color: Colors.textWhite, fontWeight: '700', fontSize: 14 },
  listContent:   { paddingHorizontal: 20, paddingBottom: 100, gap: 12 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius:    16,
    padding:         16,
    flexDirection:   'row',
    alignItems:      'center',
    gap:             14,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 1 },
    shadowOpacity:   0.06,
    shadowRadius:    6,
    elevation:       2,
  },
  iconBox: {
    width:          56,
    height:         56,
    borderRadius:   16,
    alignItems:     'center',
    justifyContent: 'center',
  },
  icon:     { fontSize: 28 },
  info:     { flex: 1, gap: 4 },
  name:     { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  meta:     { fontSize: 12, color: Colors.textSecondary },
  progress: { marginTop: 2 },
  dot: {
    width:        10,
    height:       10,
    borderRadius: 5,
  },
});