import { create } from 'zustand';

export const useListStore = create((set, get) => ({
  // ── State ──────────────────────────────────────────────
  lists:       [],
  activeListId: null,
  isLoading:   false,
  error:       null,

  // ── Actions ────────────────────────────────────────────
  setLists: (lists) => set({ lists, error: null }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  setActiveList: (listId) => set({ activeListId: listId }),

  // Add list (optimistic)
  addList: (list) =>
    set((state) => {
      if (state.lists.find((l) => l.$id === list.$id)) return state;
      return { lists: [list, ...state.lists] };
    }),

  // Update list
  updateList: (listId, updates) =>
    set((state) => ({
      lists: state.lists.map((l) =>
        l.$id === listId ? { ...l, ...updates } : l
      ),
    })),

  // Remove list
  removeList: (listId) =>
    set((state) => ({
      lists: state.lists.filter((l) => l.$id !== listId),
    })),

  // Update item counts on a list
  updateListCounts: (listId, totalItems, takenItems) =>
    set((state) => ({
      lists: state.lists.map((l) =>
        l.$id === listId ? { ...l, totalItems, takenItems } : l
      ),
    })),

  // Get active list object
  getActiveList: () => {
    const { lists, activeListId } = get();
    return lists.find((l) => l.$id === activeListId) || null;
  },

  // Get completion percentage
  getListProgress: (listId) => {
    const list = get().lists.find((l) => l.$id === listId);
    if (!list || list.totalItems === 0) return 0;
    return Math.round((list.takenItems / list.totalItems) * 100);
  },
}));