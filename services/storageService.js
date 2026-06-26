import { storage, ID } from './appwrite';
import { BUCKET_ID }   from '../constants/appwrite';
import { account }     from './appwrite';

// ── Upload profile photo ──────────────────────────────────────────
export const uploadProfilePhoto = async (fileUri, userId) => {
  try {
    // Create file object for Appwrite
    const filename  = `avatar_${userId}_${Date.now()}.jpg`;
    const file = {
      uri:  fileUri,
      name: filename,
      type: 'image/jpeg',
      size: await getFileSize(fileUri),
    };

    const response = await storage.createFile(
      BUCKET_ID,
      ID.unique(),
      file
    );

    return response.$id;
  } catch (error) {
    throw new Error(error.message || 'Failed to upload photo');
  }
};

// ── Get photo URL ─────────────────────────────────────────────────
export const getProfilePhotoUrl = (fileId) => {
  if (!fileId) return null;
  try {
    return storage.getFilePreview(
      BUCKET_ID,
      fileId,
      200,  // width
      200,  // height
      'center',
      80    // quality
    ).href;
  } catch {
    return null;
  }
};

// ── Delete old photo ──────────────────────────────────────────────
export const deleteProfilePhoto = async (fileId) => {
  if (!fileId) return;
  try {
    await storage.deleteFile(BUCKET_ID, fileId);
  } catch {
    // Silently fail — file may already be deleted
  }
};

// ── Get file size helper ──────────────────────────────────────────
const getFileSize = async (uri) => {
  try {
    const response = await fetch(uri);
    const blob     = await response.blob();
    return blob.size;
  } catch {
    return 0;
  }
};

// ── Update member avatar in database ─────────────────────────────
export const updateMemberAvatar = async (databases, DATABASE_ID, COLLECTIONS, memberId, avatarUrl) => {
  try {
    const { databases: db } = await import('./appwrite');
    const { DATABASE_ID: DB_ID, COLLECTIONS: COLS } = await import('../constants/appwrite');
    await db.updateDocument(DB_ID, COLS.MEMBERS, memberId, { avatarUrl });
  } catch (error) {
    throw new Error(error.message || 'Failed to update avatar');
  }
};