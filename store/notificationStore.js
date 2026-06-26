import { create } from 'zustand';

export const useNotificationStore = create((set, get) => ({
  // ── State ──────────────────────────────────────────────
  notifications: [],
  unreadCount:   0,
  isLoading:     false,

  // ── Actions ────────────────────────────────────────────
  setNotifications: (notifications, currentUserId) =>
    set({
      notifications,
      unreadCount: notifications.filter(
        (n) => !n.readBy?.includes(currentUserId)
      ).length,
    }),

  setLoading: (isLoading) => set({ isLoading }),

  // Add new notification (from realtime)
  addNotification: (notification, currentUserId) =>
    set((state) => {
      if (state.notifications.find((n) => n.$id === notification.$id))
        return state;
      const newNotifs = [notification, ...state.notifications];
      const unread = newNotifs.filter(
        (n) => !n.readBy?.includes(currentUserId)
      ).length;
      return { notifications: newNotifs, unreadCount: unread };
    }),

  // Mark single notification as read
  markRead: (notifId, userId) =>
    set((state) => {
      const updated = state.notifications.map((n) =>
        n.$id === notifId && !n.readBy?.includes(userId)
          ? { ...n, readBy: [...(n.readBy || []), userId] }
          : n
      );
      return {
        notifications: updated,
        unreadCount: updated.filter((n) => !n.readBy?.includes(userId)).length,
      };
    }),

  // Mark all as read
  markAllRead: (userId) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.readBy?.includes(userId)
          ? n
          : { ...n, readBy: [...(n.readBy || []), userId] }
      ),
      unreadCount: 0,
    })),

  clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
}));