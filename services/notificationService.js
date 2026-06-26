import { databases, ID, Query, Permission, Role } from './appwrite';
import { DATABASE_ID, COLLECTIONS } from '../constants/appwrite';

// ── CREATE NOTIFICATION ───────────────────────────────────────────
export const createNotification = async ({
  familyId,
  type,
  actorId,
  actorName,
  targetId,
  targetType,
  targetName,
  message,
}) => {
  try {
    return await databases.createDocument(
      DATABASE_ID,
      COLLECTIONS.NOTIFICATIONS,
      ID.unique(),
      {
        familyId,
        type,
        actorId,
        actorName,
        targetId,
        targetType,
        targetName,
        message,
        readBy: [],
      },
      [
        Permission.read(Role.users()),
        Permission.update(Role.users()),
      ]
    );
  } catch {
    // Notifications are non-critical — fail silently
  }
};

// ── GET FAMILY NOTIFICATIONS ──────────────────────────────────────
export const getFamilyNotifications = async (familyId, limit = 50) => {
  try {
    const result = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.NOTIFICATIONS,
      [
        Query.equal('familyId', familyId),
        Query.orderDesc('$createdAt'),
        Query.limit(limit),
      ]
    );
    return result.documents;
  } catch (error) {
    throw new Error(error.message || 'Failed to get notifications');
  }
};

// ── MARK NOTIFICATION AS READ ─────────────────────────────────────
export const markNotificationRead = async (notifId, userId, currentReadBy = []) => {
  try {
    if (currentReadBy.includes(userId)) return;
    await databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.NOTIFICATIONS,
      notifId,
      { readBy: [...currentReadBy, userId] }
    );
  } catch {
    // Silently fail
  }
};

// ── MARK ALL AS READ ──────────────────────────────────────────────
export const markAllNotificationsRead = async (familyId, userId) => {
  try {
    const notifications = await getFamilyNotifications(familyId, 100);
    await Promise.all(
      notifications
        .filter((n) => !n.readBy?.includes(userId))
        .map((n) => markNotificationRead(n.$id, userId, n.readBy))
    );
  } catch {
    // Silently fail
  }
};

// ── GET UNREAD COUNT ──────────────────────────────────────────────
export const getUnreadCount = (notifications, userId) => {
  return notifications.filter((n) => !n.readBy?.includes(userId)).length;
};