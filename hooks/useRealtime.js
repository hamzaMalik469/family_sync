import { useEffect, useRef } from 'react';
import {
  subscribeToItems,
  subscribeToMembers,
  subscribeToNotifications,
  isCreateEvent,
  isUpdateEvent,
  isDeleteEvent,
} from '../services/realtimeService';
import { useItemStore }         from '../store/itemStore';
import { useFamilyStore }       from '../store/familyStore';
import { useNotificationStore } from '../store/notificationStore';
import { useAuthStore }         from '../store/authStore';

// ── Subscribe to all items changes (filtered by listId) ──────────
export const useListRealtime = (listId) => {
  const { addItem, updateItem, removeItem } = useItemStore();
  const unsubRef = useRef(null);

  useEffect(() => {
    if (!listId) return;

    unsubRef.current = subscribeToItems((response) => {
      const { events, payload } = response;
      if (payload.listId !== listId) return;

      if (isCreateEvent(events)) addItem(payload);
      if (isUpdateEvent(events)) updateItem(payload.$id, payload);
      if (isDeleteEvent(events)) removeItem(payload.$id);
    });

    return () => unsubRef.current?.();
  }, [listId]);
};

// ── Subscribe to member online status changes ─────────────────────
export const useMembersRealtime = (familyId) => {
  const { addMember, updateMember, removeMember } = useFamilyStore();
  const unsubRef = useRef(null);

  useEffect(() => {
    if (!familyId) return;

    unsubRef.current = subscribeToMembers((response) => {
      const { events, payload } = response;
      if (payload.familyId !== familyId) return;

      if (isCreateEvent(events)) addMember(payload);
      if (isUpdateEvent(events)) updateMember(payload.$id, payload);
      if (isDeleteEvent(events)) removeMember(payload.$id);
    });

    return () => unsubRef.current?.();
  }, [familyId]);
};

// ── Subscribe to new notifications ───────────────────────────────
export const useNotificationsRealtime = (familyId) => {
  const { addNotification } = useNotificationStore();
  const { user }            = useAuthStore();
  const unsubRef            = useRef(null);

  useEffect(() => {
    if (!familyId || !user) return;

    unsubRef.current = subscribeToNotifications((response) => {
      const { events, payload } = response;
      if (payload.familyId !== familyId) return;
      if (isCreateEvent(events)) addNotification(payload, user.$id);
    });

    return () => unsubRef.current?.();
  }, [familyId, user]);
};