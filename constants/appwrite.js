// ── Appwrite Connection ─────────────────────────────────────────
export const APPWRITE_ENDPOINT  = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT;
export const APPWRITE_PROJECT   = process.env.EXPO_PUBLIC_PROJECT_ID;

// ── Database ────────────────────────────────────────────────────
export const DATABASE_ID        = process.env.EXPO_PUBLIC_DATABASE_ID;

// ── Collections ─────────────────────────────────────────────────
export const COLLECTIONS = {
  FAMILIES:      'families',
  MEMBERS:       'members',
  LISTS:         'lists',
  ITEMS:         'items',
  NOTIFICATIONS: 'notifications',
};

// ── Storage ─────────────────────────────────────────────────────
export const BUCKET_ID          = process.env.EXPO_PUBLIC_BUCKET_ID;

// ── Appwrite Realtime Channels ───────────────────────────────────
export const getItemsChannel = (dbId) =>
  `databases.${dbId}.collections.${COLLECTIONS.ITEMS}.documents`;

export const getListChannel = (dbId, listId) =>
  `databases.${dbId}.collections.${COLLECTIONS.LISTS}.documents.${listId}`;

export const getMembersChannel = (dbId) =>
  `databases.${dbId}.collections.${COLLECTIONS.MEMBERS}.documents`;

export const getNotificationsChannel = (dbId) =>
  `databases.${dbId}.collections.${COLLECTIONS.NOTIFICATIONS}.documents`;