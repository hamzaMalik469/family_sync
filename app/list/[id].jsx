import { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  RefreshControl,
  Animated,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { useAuthStore }   from '../../store/authStore';
import { useFamilyStore } from '../../store/familyStore';
import { useListStore }   from '../../store/listStore';
import { useItemStore }   from '../../store/itemStore';

import { getList }      from '../../services/listService';
import { getListItems } from '../../services/itemService';
import { createNotification } from '../../services/notificationService';

import { useListRealtime }   from '../../hooks/useRealtime';
import { useItems }          from '../../hooks/useItems';

import Colors       from '../../constants/colors';
import Config       from '../../constants/config';

import ItemCard         from '../../components/lists/ItemCard';
import AddItemSheet     from '../../components/lists/AddItemSheet';
import ItemActionSheet  from '../../components/lists/ItemActionSheet';
import MemberStrip      from '../../components/lists/MemberStrip';
import LiveActivityBanner from '../../components/lists/LiveActivityBanner';
import ProgressBar      from '../../components/common/ProgressBar';
import EmptyState       from '../../components/common/EmptyState';
import LoadingSpinner   from '../../components/common/LoadingSpinner';
import Toast            from '../../components/common/Toast';
import ConfettiWrapper  from '../../components/common/ConfettiWrapper';

export default function ListDetail() {
  const { id: listId } = useLocalSearchParams();
  const router         = useRouter();

  const { user }    = useAuthStore();
  const { family, members } = useFamilyStore();
  const { lists, updateList } = useListStore();
  const {
    setItems,
    getItemsForList,
    getPendingItems,
    getTakenItems,
    getTotalCount,
    getTakenCount,
  } = useItemStore();

  // ── Local state ───────────────────────────────────────────────
  const [list, setList]               = useState(null);
  const [isLoading, setIsLoading]     = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showAddSheet, setShowAddSheet]   = useState(false);
  const [selectedItem, setSelectedItem]   = useState(null);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [liveActivity, setLiveActivity]   = useState(null);
  const [wasComplete, setWasComplete]     = useState(false);
  const [showConfetti, setShowConfetti]   = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });

  // ── Refs ──────────────────────────────────────────────────────
  const confettiRef   = useRef(null);
  const headerAnim    = useRef(new Animated.Value(0)).current;

  // ── Hooks ─────────────────────────────────────────────────────
  const familyId = user?.prefs?.familyId;
  const {
    addNewItem,
    takeItem,
    undoTakeItem,
    deleteItem,
  } = useItems(listId, familyId);

  // Subscribe to realtime updates for this list
  useListRealtime(listId);

  // ── Computed values ───────────────────────────────────────────
  const pendingItems = getPendingItems(listId);
  const takenItems   = getTakenItems(listId);
  const totalCount   = getTotalCount(listId);
  const takenCount   = getTakenCount(listId);
  const progress     = totalCount > 0
    ? Math.round((takenCount / totalCount) * 100)
    : 0;

  // ── Show toast helper ─────────────────────────────────────────
  const showToast = useCallback((message, type = 'info') => {
    setToast({ visible: true, message, type });
  }, []);

  // ── Load list data ────────────────────────────────────────────
  const loadList = useCallback(async () => {
    if (!listId) return;
    try {
      const [listData, itemsData] = await Promise.all([
        getList(listId),
        getListItems(listId),
      ]);
      setList(listData);
      setItems(listId, itemsData);

      // Animate header in
      Animated.spring(headerAnim, {
        toValue:         1,
        tension:         80,
        friction:        10,
        useNativeDriver: true,
      }).start();

    } catch (err) {
      showToast('Failed to load list', 'error');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [listId]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  // ── Check for list completion ─────────────────────────────────
  useEffect(() => {
    if (totalCount > 0 && takenCount === totalCount && !wasComplete) {
      setWasComplete(true);
      setShowConfetti(true);
      showToast('🎉 List completed! Great teamwork!', 'success');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Notify all family members
      if (list && familyId) {
        createNotification({
          familyId,
          type:       Config.NOTIF_TYPES.LIST_COMPLETE,
          actorId:    user.$id,
          actorName:  user.name,
          targetId:   listId,
          targetType: 'list',
          targetName: list.name,
          message:    `🎉 "${list.name}" is 100% complete! Great teamwork!`,
        });
      }
    }

    if (takenCount < totalCount) {
      setWasComplete(false);
    }
  }, [takenCount, totalCount]);

  // ── Handle mark as taken ──────────────────────────────────────
  const handleTakeItem = useCallback(async (item) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const result = await takeItem(item.$id);
    if (result.success) {
      showToast(`✅ "${item.name}" marked as taken`, 'success');
    } else {
      showToast(result.error, 'error');
    }
  }, [takeItem]);

  // ── Handle undo taken ─────────────────────────────────────────
  const handleUndoTake = useCallback(async (item) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await undoTakeItem(item.$id);
    if (result.success) {
      showToast(`↩️ "${item.name}" moved back to pending`, 'info');
    } else {
      showToast(result.error, 'error');
    }
  }, [undoTakeItem]);

  // ── Handle delete item ────────────────────────────────────────
  const handleDeleteItem = useCallback(async (item) => {
    Alert.alert(
      'Remove Item',
      `Remove "${item.name}" from the list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text:  'Remove',
          style: 'destructive',
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            const result = await deleteItem(item.$id, item.creatorId);
            if (result.success) {
              showToast(`🗑️ "${item.name}" removed`, 'info');
              setShowActionSheet(false);
            } else {
              showToast(result.error, 'error');
            }
          },
        },
      ]
    );
  }, [deleteItem]);

  // ── Handle add item ───────────────────────────────────────────
  const handleAddItem = useCallback(async (itemData) => {
    const result = await addNewItem(itemData);
    if (result.success) {
      showToast(`➕ "${itemData.name}" added to list`, 'success');
      setShowAddSheet(false);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      showToast(result.error, 'error');
    }
    return result;
  }, [addNewItem]);

  // ── Handle item press (open action sheet) ─────────────────────
  const handleItemPress = useCallback((item) => {
    setSelectedItem(item);
    setShowActionSheet(true);
    Haptics.selectionAsync();
  }, []);

  // ── Handle refresh ────────────────────────────────────────────
  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    loadList();
  }, [loadList]);

  // ── Section list data ─────────────────────────────────────────
  const sections = [];
  if (pendingItems.length > 0) {
    sections.push({
      title: `PENDING  (${pendingItems.length})`,
      data:  pendingItems,
      type:  'pending',
    });
  }
  if (takenItems.length > 0) {
    sections.push({
      title: `TAKEN ✓  (${takenItems.length})`,
      data:  takenItems,
      type:  'taken',
    });
  }

  // ── Loading state ─────────────────────────────────────────────
  if (isLoading) {
    return (
      <LoadingSpinner
        fullScreen
        message="Loading list..."
        color={list?.color || Colors.primary}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ConfettiWrapper
        show={showConfetti}
        onDone={() => setShowConfetti(false)}
      />

      {/* ── Header ─────────────────────────────────────────── */}
      <Animated.View
        style={[
          styles.header,
          {
            opacity:   headerAnim,
            transform: [{
              translateY: headerAnim.interpolate({
                inputRange:  [0, 1],
                outputRange: [-20, 0],
              }),
            }],
          },
        ]}
      >
        {/* Top row */}
        <View style={styles.headerTop}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            activeOpacity={0.7}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>

          <View style={styles.headerTitle}>
            <Text style={styles.listIcon}>{list?.icon || '📋'}</Text>
            <Text style={styles.listName} numberOfLines={1}>
              {list?.name || 'List'}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.optionsBtn}
            activeOpacity={0.7}
          >
            <Text style={styles.optionsIcon}>⋯</Text>
          </TouchableOpacity>
        </View>

        {/* Member strip */}
        <MemberStrip
          members={members}
          listMemberIds={list?.memberIds || []}
          style={styles.memberStrip}
        />

        {/* Progress bar */}
        <View style={styles.progressSection}>
          <View style={styles.progressLabels}>
            <Text style={styles.progressText}>
              {takenCount} of {totalCount} taken
            </Text>
            <Text style={[styles.progressPercent, { color: list?.color || Colors.primary }]}>
              {progress}%
            </Text>
          </View>
          <ProgressBar
            progress={progress}
            height={10}
            style={styles.progressBar}
          />
        </View>
      </Animated.View>

      {/* ── Live activity banner ────────────────────────────── */}
      {liveActivity && (
        <LiveActivityBanner
          message={liveActivity}
          onDismiss={() => setLiveActivity(null)}
        />
      )}

      {/* ── Items List ──────────────────────────────────────── */}
      {totalCount === 0 ? (
        <EmptyState
          emoji="🛒"
          title="List is empty"
          message="Add the first item to get started. Your family will see it instantly!"
          actionLabel="+ Add First Item"
          onAction={() => setShowAddSheet(true)}
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.$id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={list?.color || Colors.primary}
            />
          }
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <View style={styles.sectionLine} />
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.sectionLine} />
            </View>
          )}
          renderItem={({ item, section }) => (
            <ItemCard
              item={item}
              currentUserId={user?.$id}
              listColor={list?.color || Colors.primary}
              onPress={() => handleItemPress(item)}
              onTake={() => handleTakeItem(item)}
              onUndoTake={() => handleUndoTake(item)}
              isTaken={section.type === 'taken'}
            />
          )}
          ListFooterComponent={<View style={styles.listFooter} />}
        />
      )}

      {/* ── FAB ─────────────────────────────────────────────── */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: list?.color || Colors.primary }]}
        onPress={() => setShowAddSheet(true)}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>+</Text>
        <Text style={styles.fabText}>Add Item</Text>
      </TouchableOpacity>

      {/* ── Add Item Sheet ───────────────────────────────────── */}
      <AddItemSheet
        visible={showAddSheet}
        listColor={list?.color || Colors.primary}
        onClose={() => setShowAddSheet(false)}
        onAdd={handleAddItem}
      />

      {/* ── Item Action Sheet ────────────────────────────────── */}
      <ItemActionSheet
        visible={showActionSheet}
        item={selectedItem}
        currentUserId={user?.$id}
        listColor={list?.color || Colors.primary}
        onClose={() => {
          setShowActionSheet(false);
          setSelectedItem(null);
        }}
        onTake={() => {
          handleTakeItem(selectedItem);
          setShowActionSheet(false);
        }}
        onUndoTake={() => {
          handleUndoTake(selectedItem);
          setShowActionSheet(false);
        }}
        onDelete={() => handleDeleteItem(selectedItem)}
      />

      {/* ── Toast ───────────────────────────────────────────── */}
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
  safe: {
    flex:            1,
    backgroundColor: Colors.background,
  },

  // ── Header ──────────────────────────────────────────────────
  header: {
    backgroundColor:  Colors.surface,
    paddingBottom:    16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    shadowColor:      '#000',
    shadowOffset:     { width: 0, height: 2 },
    shadowOpacity:    0.06,
    shadowRadius:     8,
    elevation:        3,
  },
  headerTop: {
    flexDirection:     'row',
    alignItems:        'center',
    paddingHorizontal: 16,
    paddingTop:        12,
    paddingBottom:     12,
  },
  backBtn: {
    width:          40,
    height:         40,
    borderRadius:   12,
    backgroundColor: Colors.surfaceSecond,
    alignItems:     'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize:   20,
    color:      Colors.textPrimary,
    fontWeight: '600',
  },
  headerTitle: {
    flex:           1,
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'center',
    gap:            8,
    paddingHorizontal: 12,
  },
  listIcon: {
    fontSize: 22,
  },
  listName: {
    fontSize:   18,
    fontWeight: '800',
    color:      Colors.textPrimary,
    flexShrink: 1,
  },
  optionsBtn: {
    width:          40,
    height:         40,
    borderRadius:   12,
    backgroundColor: Colors.surfaceSecond,
    alignItems:     'center',
    justifyContent: 'center',
  },
  optionsIcon: {
    fontSize:   20,
    color:      Colors.textPrimary,
    fontWeight: '700',
  },

  // ── Member strip ─────────────────────────────────────────────
  memberStrip: {
    paddingHorizontal: 16,
    marginBottom:      4,
  },

  // ── Progress ─────────────────────────────────────────────────
  progressSection: {
    paddingHorizontal: 16,
    gap:               6,
  },
  progressLabels: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
  },
  progressText: {
    fontSize:   13,
    color:      Colors.textSecondary,
    fontWeight: '500',
  },
  progressPercent: {
    fontSize:   14,
    fontWeight: '800',
  },
  progressBar: {
    width: '100%',
  },

  // ── Section headers ───────────────────────────────────────────
  sectionHeader: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            10,
    paddingHorizontal: 16,
    paddingVertical:   14,
  },
  sectionLine: {
    flex:            1,
    height:          1,
    backgroundColor: Colors.border,
  },
  sectionTitle: {
    fontSize:      11,
    fontWeight:    '700',
    color:         Colors.textMuted,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },

  // ── List ─────────────────────────────────────────────────────
  listContent: {
    paddingBottom: 120,
  },
  listFooter: {
    height: 20,
  },

  // ── FAB ──────────────────────────────────────────────────────
  fab: {
    position:        'absolute',
    bottom:          30,
    right:           20,
    flexDirection:   'row',
    alignItems:      'center',
    gap:             8,
    paddingVertical:   14,
    paddingHorizontal: 22,
    borderRadius:    20,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 4 },
    shadowOpacity:   0.3,
    shadowRadius:    10,
    elevation:       8,
  },
  fabIcon: {
    fontSize:   22,
    color:      Colors.textWhite,
    fontWeight: '300',
    lineHeight: 24,
  },
  fabText: {
    fontSize:   15,
    fontWeight: '700',
    color:      Colors.textWhite,
  },
});