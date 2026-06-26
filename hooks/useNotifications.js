import { useCallback } from 'react';
import { useNotificationStore } from '../store/notificationStore';
import { useAuthStore }         from '../store/authStore';
import {
  getFamilyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../services/notificationService';

export const useNotifications = () => {
  const {
    notifications, unreadCount, isLoading,
    setNotifications, setLoading, markRead, markAllRead,
  } = useNotificationStore();
  const { user } = useAuthStore();

  const fetchNotifications = useCallback(async (familyId) => {
    if (!familyId) return;
    setLoading(true);
    try {
      const data = await getFamilyNotifications(familyId);
      setNotifications(data, user?.$id);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const readNotification = useCallback(async (notif) => {
    if (!user || notif.readBy?.includes(user.$id)) return;
    await markNotificationRead(notif.$id, user.$id, notif.readBy);
    markRead(notif.$id, user.$id);
  }, [user]);

  const readAll = useCallback(async (familyId) => {
    if (!user || !familyId) return;
    await markAllNotificationsRead(familyId, user.$id);
    markAllRead(user.$id);
  }, [user]);

  return {
    notifications,
    unreadCount,
    isLoading,
    fetchNotifications,
    readNotification,
    readAll,
  };
};