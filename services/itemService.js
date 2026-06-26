import { databases, ID, Query, Permission, Role } from './appwrite';
import { DATABASE_ID, COLLECTIONS } from '../constants/appwrite';

// ── ADD ITEM (with ownership permissions) ─────────────────────────
export const addItem = async ({
  listId,
  familyId,
  name,
  details   = '',
  quantity  = 1,
  category  = '',
  priority  = 'normal',
  currentUser,
}) => {
  try {
    return await databases.createDocument(
      DATABASE_ID,
      COLLECTIONS.ITEMS,
      ID.unique(),
      {
        listId,
        familyId,
        name:        name.trim(),
        details:     details.trim(),
        quantity,
        category,
        priority,
        status:      'pending',
        creatorId:   currentUser.$id,
        creatorName: currentUser.name,
        takenById:   '',
        takenByName: '',
        takenAt:     null,
      },
      [
        // All family members can READ and UPDATE (mark taken)
        Permission.read(Role.users()),
        Permission.update(Role.users()),
        // ONLY creator can DELETE and fully WRITE
        Permission.delete(Role.user(currentUser.$id)),
        Permission.write(Role.user(currentUser.$id)),
      ]
    );
  } catch (error) {
    throw new Error(error.message || 'Failed to add item');
  }
};

// ── GET ALL ITEMS FOR A LIST ──────────────────────────────────────
export const getListItems = async (listId) => {
  try {
    const result = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.ITEMS,
      [
        Query.equal('listId', listId),
        Query.orderDesc('$createdAt'),
        Query.limit(200),
      ]
    );
    return result.documents;
  } catch (error) {
    throw new Error(error.message || 'Failed to get items');
  }
};

// ── MARK ITEM AS TAKEN ────────────────────────────────────────────
export const markItemTaken = async (itemId, currentUser) => {
  try {
    return await databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.ITEMS,
      itemId,
      {
        status:      'taken',
        takenById:   currentUser.$id,
        takenByName: currentUser.name,
        takenAt:     new Date().toISOString(),
      }
    );
  } catch (error) {
    throw new Error(error.message || 'Failed to mark item as taken');
  }
};

// ── MARK ITEM AS PENDING (undo taken) ────────────────────────────
export const markItemPending = async (itemId) => {
  try {
    return await databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.ITEMS,
      itemId,
      {
        status:      'pending',
        takenById:   '',
        takenByName: '',
        takenAt:     null,
      }
    );
  } catch (error) {
    throw new Error(error.message || 'Failed to undo item');
  }
};

// ── EDIT ITEM (only creator) ──────────────────────────────────────
export const editItem = async (itemId, updates, currentUserId, creatorId) => {
  if (currentUserId !== creatorId) {
    throw new Error('Only the item creator can edit this item');
  }
  try {
    return await databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.ITEMS,
      itemId,
      {
        name:     updates.name?.trim()    || undefined,
        details:  updates.details?.trim() || undefined,
        quantity: updates.quantity        || undefined,
        priority: updates.priority        || undefined,
      }
    );
  } catch (error) {
    throw new Error(error.message || 'Failed to edit item');
  }
};

// ── REMOVE ITEM (only creator) ────────────────────────────────────
export const removeItem = async (itemId, currentUserId, creatorId) => {
  // UI-level check first (Appwrite also enforces at backend)
  if (currentUserId !== creatorId) {
    throw new Error('Only the item creator can remove this item');
  }
  try {
    await databases.deleteDocument(DATABASE_ID, COLLECTIONS.ITEMS, itemId);
  } catch (error) {
    throw new Error(error.message || 'Failed to remove item');
  }
};

// ── DELETE ALL ITEMS IN A LIST ────────────────────────────────────
export const clearList = async (listId) => {
  try {
    const result = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.ITEMS,
      [Query.equal('listId', listId), Query.limit(200)]
    );
    await Promise.all(
      result.documents.map((item) =>
        databases.deleteDocument(DATABASE_ID, COLLECTIONS.ITEMS, item.$id)
      )
    );
  } catch (error) {
    throw new Error(error.message || 'Failed to clear list');
  }
};