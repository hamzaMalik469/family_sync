import { create } from 'zustand';

export const useItemStore = create((set, get) => ({
  // ── State ──────────────────────────────────────────────
  itemsByList: {},   // { [listId]: Item[] }
  isLoading:   false,
  error:       null,

  // ── Actions ────────────────────────────────────────────
  setItems: (listId, items) =>
    set((state) => ({
      itemsByList: { ...state.itemsByList, [listId]: items },
      error: null,
    })),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  // Add item (from realtime or optimistic)
  addItem: (item) =>
    set((state) => {
      const existing = state.itemsByList[item.listId] || [];
      if (existing.find((i) => i.$id === item.$id)) return state;
      return {
        itemsByList: {
          ...state.itemsByList,
          [item.listId]: [item, ...existing],
        },
      };
    }),

  // Update item (mark taken, edit, etc.)
  updateItem: (itemId, updatedData) =>
    set((state) => {
      const newByList = { ...state.itemsByList };
      Object.keys(newByList).forEach((listId) => {
        newByList[listId] = newByList[listId].map((item) =>
          item.$id === itemId ? { ...item, ...updatedData } : item
        );
      });
      return { itemsByList: newByList };
    }),

  // Remove item
  removeItem: (itemId) =>
    set((state) => {
      const newByList = { ...state.itemsByList };
      Object.keys(newByList).forEach((listId) => {
        newByList[listId] = newByList[listId].filter(
          (item) => item.$id !== itemId
        );
      });
      return { itemsByList: newByList };
    }),

  // Clear all items for a list
  clearListItems: (listId) =>
    set((state) => ({
      itemsByList: { ...state.itemsByList, [listId]: [] },
    })),

  // ── Computed ───────────────────────────────────────────
  getItemsForList: (listId) => get().itemsByList[listId] || [],

  getPendingItems: (listId) =>
    (get().itemsByList[listId] || []).filter(
      (item) => item.status === 'pending'
    ),

  getTakenItems: (listId) =>
    (get().itemsByList[listId] || []).filter(
      (item) => item.status === 'taken'
    ),

  getPendingCount: (listId) =>
    (get().itemsByList[listId] || []).filter(
      (item) => item.status === 'pending'
    ).length,

  getTakenCount: (listId) =>
    (get().itemsByList[listId] || []).filter(
      (item) => item.status === 'taken'
    ).length,

  getTotalCount: (listId) =>
    (get().itemsByList[listId] || []).length,
}));