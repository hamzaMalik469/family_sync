import { create } from 'zustand';

export const useFamilyStore = create((set, get) => ({
  // ── State ──────────────────────────────────────────────
  family:      null,
  members:     [],
  isLoading:   false,
  error:       null,

  // ── Actions ────────────────────────────────────────────
  setFamily: (family) => set({ family, error: null }),

  setMembers: (members) => set({ members }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  clearFamily: () => set({ family: null, members: [], error: null }),

  // Add a new member (from realtime)
  addMember: (member) =>
    set((state) => {
      if (state.members.find((m) => m.$id === member.$id)) return state;
      return { members: [...state.members, member] };
    }),

  // Update member (e.g., online status)
  updateMember: (memberId, updates) =>
    set((state) => ({
      members: state.members.map((m) =>
        m.$id === memberId ? { ...m, ...updates } : m
      ),
    })),

  // Remove member
  removeMember: (memberId) =>
    set((state) => ({
      members: state.members.filter((m) => m.$id !== memberId),
    })),

  // Get member by userId
  getMemberByUserId: (userId) =>
    get().members.find((m) => m.userId === userId),

  // Get member display name
  getMemberName: (userId) => {
    const member = get().members.find((m) => m.userId === userId);
    return member?.name || 'Family Member';
  },

  // Get member avatar color
  getMemberColor: (userId) => {
    const member = get().members.find((m) => m.userId === userId);
    return member?.avatarColor || '#4A90E2';
  },

  // Update invite code after regeneration
  updateInviteCode: (inviteCode, codeExpiry) =>
    set((state) => ({
      family: state.family
        ? { ...state.family, inviteCode, codeExpiry }
        : null,
    })),
}));