import { useCallback }   from 'react';
import { useItemStore }  from '../store/itemStore';
import { useListStore }  from '../store/listStore';
import { useAuthStore }  from '../store/authStore';
import {
  getListItems,
  addItem,
  markItemTaken,
  markItemPending,
  editItem,
  removeItem,
} from '../services/itemService';
import { updateListCounts }   from '../services/listService';
import { createNotification } from '../services/notificationService';
import Config from '../constants/config';

export const useItems = (listId, familyId) => {
  const {
    setItems,
    addItem:      storeAddItem,
    updateItem,
    removeItem:   storeRemoveItem,
    setLoading,
    isLoading,
    getPendingItems,
    getTakenItems,
    getTotalCount,
    getTakenCount,
  } = useItemStore();

  const { updateListCounts: storeUpdateCounts } = useListStore();
  const { user } = useAuthStore();

  // ── Sync counts helper ───────────────────────────────────────
  const syncCounts = useCallback(async (items) => {
    const total = items.length;
    const taken = items.filter((i) => i.status === Config.ITEM_STATUS.TAKEN).length;
    storeUpdateCounts(listId, total, taken);
    await updateListCounts(listId, total, taken).catch(() => {});
  }, [listId]);

  // ── Fetch items ──────────────────────────────────────────────
  const fetchItems = useCallback(async () => {
    if (!listId) return;
    setLoading(true);
    try {
      const items = await getListItems(listId);
      setItems(listId, items);
      await syncCounts(items);
    } catch (err) {
      console.error('fetchItems error:', err.message);
    } finally {
      setLoading(false);
    }
  }, [listId, syncCounts]);

  // ── Add item ─────────────────────────────────────────────────
  const addNewItem = useCallback(async (itemData) => {
    try {
      const newItem = await addItem({
        ...itemData,
        listId,
        familyId,
        currentUser: user,
      });
      storeAddItem(newItem);

      // Sync counts
      const allItems = useItemStore.getState().getItemsForList(listId);
      await syncCounts([...allItems, newItem]);

      // Create notification
      await createNotification({
        familyId,
        type:       Config.NOTIF_TYPES.ITEM_ADDED,
        actorId:    user.$id,
        actorName:  user.name,
        targetId:   newItem.$id,
        targetType: 'item',
        targetName: newItem.name,
        message:    `${user.name} added "${newItem.name}" to the list`,
      });

      return { success: true, item: newItem };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, [listId, familyId, user, syncCounts]);

  // ── Mark taken ───────────────────────────────────────────────
  const takeItem = useCallback(async (itemId) => {
    try {
      const updated = await markItemTaken(itemId, user);
      updateItem(itemId, updated);

      // Sync counts
      const allItems = useItemStore.getState().getItemsForList(listId);
      const updatedItems = allItems.map((i) =>
        i.$id === itemId ? { ...i, status: 'taken' } : i
      );
      await syncCounts(updatedItems);

      // Notification
      await createNotification({
        familyId,
        type:       Config.NOTIF_TYPES.ITEM_TAKEN,
        actorId:    user.$id,
        actorName:  user.name,
        targetId:   itemId,
        targetType: 'item',
        targetName: updated.name || 'item',
        message:    `${user.name} marked "${updated.name}" as taken`,
      });

      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, [user, listId, familyId, syncCounts]);

  // ── Undo taken ───────────────────────────────────────────────
  const undoTakeItem = useCallback(async (itemId) => {
    try {
      const updated = await markItemPending(itemId);
      updateItem(itemId, updated);

      // Sync counts
      const allItems = useItemStore.getState().getItemsForList(listId);
      const updatedItems = allItems.map((i) =>
        i.$id === itemId ? { ...i, status: 'pending' } : i
      );
      await syncCounts(updatedItems);

      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, [listId, syncCounts]);

  // ── Delete item ──────────────────────────────────────────────
  const deleteItem = useCallback(async (itemId, creatorId) => {
    try {
      await removeItem(itemId, user.$id, creatorId);
      storeRemoveItem(itemId);

      // Sync counts
      const allItems = useItemStore.getState().getItemsForList(listId);
      const remaining = allItems.filter((i) => i.$id !== itemId);
      await syncCounts(remaining);

      // Notification
      await createNotification({
        familyId,
        type:       Config.NOTIF_TYPES.ITEM_REMOVED,
        actorId:    user.$id,
        actorName:  user.name,
        targetId:   itemId,
        targetType: 'item',
        targetName: 'an item',
        message:    `${user.name} removed an item from the list`,
      });

      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }, [user, listId, familyId, syncCounts]);

  return {
    pendingItems: getPendingItems(listId),
    takenItems:   getTakenItems(listId),
    totalCount:   getTotalCount(listId),
    takenCount:   getTakenCount(listId),
    isLoading,
    fetchItems,
    addNewItem,
    takeItem,
    undoTakeItem,
    deleteItem,
  };
};