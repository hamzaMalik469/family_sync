import { create } from 'zustand';

export const useAuthStore = create((set, get) => ({
  // ── State ──────────────────────────────────────────────
  user:         null,
  isLoggedIn:   false,
  isLoading:    true,   // true until session check completes
  sessionChecked: false,

  // ── Actions ────────────────────────────────────────────
  setUser: (user) =>
    set({
      user,
      isLoggedIn: !!user,
      isLoading:  false,
      sessionChecked: true,
    }),

  clearUser: () =>
    set({
      user:       null,
      isLoggedIn: false,
      isLoading:  false,
      sessionChecked: true,
    }),

  setLoading: (isLoading) => set({ isLoading }),

  // Update user prefs locally after changes
  updateUserPrefs: (prefs) =>
    set((state) => ({
      user: state.user
        ? { ...state.user, prefs: { ...state.user.prefs, ...prefs } }
        : null,
    })),

  // Get user's familyId from prefs
  getFamilyId: () => get().user?.prefs?.familyId || null,

  // Get user's avatar color
  getAvatarColor: () => get().user?.prefs?.avatarColor || '#4A90E2',
}));