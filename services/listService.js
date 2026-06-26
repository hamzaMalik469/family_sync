import { databases, ID, Query, Permission, Role } from './appwrite';
import { DATABASE_ID, COLLECTIONS } from '../constants/appwrite';

// ── CREATE LIST ───────────────────────────────────────────────────
export const createList = async ({
  familyId,
  name,
  icon = '📋',
  color = '#4A90E2',
  memberIds = [],
  addPermission = 'everyone',
  currentUser,
}) => {
  try {
    return await databases.createDocument(
      DATABASE_ID,
      COLLECTIONS.LISTS,
      ID.unique(),
      {
        familyId,
        name:          name.trim(),
        icon,
        color,
        creatorId:     currentUser.$id,
        memberIds:     [...new Set([currentUser.$id, ...memberIds])],
        addPermission,
        totalItems:    0,
        takenItems:    0,
        updatedAt:     new Date().toISOString(),
      },
      [
        Permission.read(Role.users()),
        Permission.update(Role.user(currentUser.$id)),
        Permission.delete(Role.user(currentUser.$id)),
      ]
    );
  } catch (error) {
    throw new Error(error.message || 'Failed to create list');
  }
};

// ── GET ALL LISTS FOR FAMILY ──────────────────────────────────────
export const getFamilyLists = async (familyId) => {
  try {
    const result = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.LISTS,
      [
        Query.equal('familyId', familyId),
        Query.orderDesc('$updatedAt'),
      ]
    );
    return result.documents;
  } catch (error) {
    throw new Error(error.message || 'Failed to get lists');
  }
};

// ── GET SINGLE LIST ───────────────────────────────────────────────
export const getList = async (listId) => {
  try {
    return await databases.getDocument(DATABASE_ID, COLLECTIONS.LISTS, listId);
  } catch (error) {
    throw new Error(error.message || 'Failed to get list');
  }
};

// ── UPDATE LIST ───────────────────────────────────────────────────
export const updateList = async (listId, updates) => {
  try {
    return await databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.LISTS,
      listId,
      { ...updates, updatedAt: new Date().toISOString() }
    );
  } catch (error) {
    throw new Error(error.message || 'Failed to update list');
  }
};

// ── DELETE LIST ───────────────────────────────────────────────────
export const deleteList = async (listId) => {
  try {
    await databases.deleteDocument(DATABASE_ID, COLLECTIONS.LISTS, listId);
  } catch (error) {
    throw new Error(error.message || 'Failed to delete list');
  }
};

// ── UPDATE LIST ITEM COUNTS ───────────────────────────────────────
export const updateListCounts = async (listId, totalItems, takenItems) => {
  try {
    await databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.LISTS,
      listId,
      { totalItems, takenItems, updatedAt: new Date().toISOString() }
    );
  } catch {
    // Non-critical
  }
};