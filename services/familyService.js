import { databases, ID, Query, Permission, Role } from './appwrite';
import { DATABASE_ID, COLLECTIONS }               from '../constants/appwrite';
import { account }                                from './appwrite';
import { generateInviteCode, getCodeExpiry }      from '../utils/generateCode';
import { updatePrefs }                            from './authService';

// ── CREATE FAMILY ─────────────────────────────────────────────────
export const createFamily = async ({ familyName, currentUser }) => {
  try {
    const inviteCode = generateInviteCode();
    const codeExpiry = getCodeExpiry();

    // 1. Create family document
    const family = await databases.createDocument(
      DATABASE_ID,
      COLLECTIONS.FAMILIES,
      ID.unique(),
      {
        name:        familyName.trim(),
        adminId:     currentUser.$id,
        inviteCode,
        codeExpiry,
        memberCount: 1,
      },
      [
        Permission.read(Role.users()),
        Permission.update(Role.user(currentUser.$id)),
        Permission.delete(Role.user(currentUser.$id)),
      ]
    );

    // 2. Create member record for admin
    const prefs = currentUser.prefs || {};
    await databases.createDocument(
      DATABASE_ID,
      COLLECTIONS.MEMBERS,
      ID.unique(),
      {
        familyId:    family.$id,
        userId:      currentUser.$id,
        name:        currentUser.name,
        role:        prefs.role || 'parent',
        avatarColor: prefs.avatarColor || '#4A90E2',
        avatarUrl:   '',
        isOnline:    true,
        joinedAt:    new Date().toISOString(),
      },
      [
        Permission.read(Role.users()),
        Permission.update(Role.user(currentUser.$id)),
        Permission.delete(Role.user(currentUser.$id)),
      ]
    );

    // 3. Save familyId in user prefs
    await updatePrefs({ familyId: family.$id });

    return family;
  } catch (error) {
    throw new Error(error.message || 'Failed to create family');
  }
};

// ── JOIN FAMILY WITH INVITE CODE ─────────────────────────────────
export const joinFamilyWithCode = async ({ inviteCode, currentUser }) => {
  try {
    const cleanCode = inviteCode.replace(/-/g, '').toUpperCase().trim();

    // 1. Find family by invite code
    const result = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.FAMILIES,
      [Query.equal('inviteCode', cleanCode)]
    );

    if (result.total === 0) {
      throw new Error('Invalid invite code. Please check and try again.');
    }

    const family = result.documents[0];

    // 2. Check code expiry
    if (new Date() > new Date(family.codeExpiry)) {
      throw new Error('This invite code has expired. Ask your family admin for a new one.');
    }

    // 3. Check if already a member
    const existingMember = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.MEMBERS,
      [
        Query.equal('familyId', family.$id),
        Query.equal('userId', currentUser.$id),
      ]
    );

    if (existingMember.total > 0) {
      throw new Error('You are already a member of this family.');
    }

    // 4. Create member record
    const prefs = currentUser.prefs || {};
    await databases.createDocument(
      DATABASE_ID,
      COLLECTIONS.MEMBERS,
      ID.unique(),
      {
        familyId:    family.$id,
        userId:      currentUser.$id,
        name:        currentUser.name,
        role:        prefs.role || 'other',
        avatarColor: prefs.avatarColor || '#4ECDC4',
        avatarUrl:   '',
        isOnline:    true,
        joinedAt:    new Date().toISOString(),
      },
      [
        Permission.read(Role.users()),
        Permission.update(Role.user(currentUser.$id)),
        Permission.delete(Role.user(currentUser.$id)),
      ]
    );

    // 5. Update member count
    await databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.FAMILIES,
      family.$id,
      { memberCount: (family.memberCount || 1) + 1 }
    );

    // 6. Save familyId in user prefs
    await updatePrefs({ familyId: family.$id });

    return family;
  } catch (error) {
    throw new Error(error.message || 'Failed to join family');
  }
};

// ── GET FAMILY DATA ──────────────────────────────────────────────
export const getFamily = async (familyId) => {
  try {
    return await databases.getDocument(
      DATABASE_ID,
      COLLECTIONS.FAMILIES,
      familyId
    );
  } catch (error) {
    throw new Error(error.message || 'Failed to get family data');
  }
};

// ── GET FAMILY MEMBERS ───────────────────────────────────────────
export const getFamilyMembers = async (familyId) => {
  try {
    const result = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.MEMBERS,
      [
        Query.equal('familyId', familyId),
        Query.orderAsc('joinedAt'),
      ]
    );
    return result.documents;
  } catch (error) {
    throw new Error(error.message || 'Failed to get family members');
  }
};

// ── REGENERATE INVITE CODE ───────────────────────────────────────
export const regenerateInviteCode = async (familyId) => {
  try {
    const newCode    = generateInviteCode();
    const newExpiry  = getCodeExpiry();
    return await databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.FAMILIES,
      familyId,
      { inviteCode: newCode, codeExpiry: newExpiry }
    );
  } catch (error) {
    throw new Error(error.message || 'Failed to regenerate invite code');
  }
};

// ── UPDATE MEMBER ONLINE STATUS ──────────────────────────────────
export const updateMemberOnlineStatus = async (memberId, isOnline) => {
  try {
    await databases.updateDocument(
      DATABASE_ID,
      COLLECTIONS.MEMBERS,
      memberId,
      { isOnline, lastSeen: new Date().toISOString() }
    );
  } catch {
    // Silently fail — non-critical
  }
};

// ── REMOVE MEMBER (Admin only) ───────────────────────────────────
export const removeMember = async (memberId, familyId) => {
  try {
    await databases.deleteDocument(DATABASE_ID, COLLECTIONS.MEMBERS, memberId);

    const family = await databases.getDocument(
      DATABASE_ID, COLLECTIONS.FAMILIES, familyId
    );
    await databases.updateDocument(
      DATABASE_ID, COLLECTIONS.FAMILIES, familyId,
      { memberCount: Math.max(0, (family.memberCount || 1) - 1) }
    );
  } catch (error) {
    throw new Error(error.message || 'Failed to remove member');
  }
};

// ── LEAVE FAMILY ─────────────────────────────────────────────────
export const leaveFamily = async (familyId, currentUserId) => {
  try {
    // Find member record
    const result = await databases.listDocuments(
      DATABASE_ID,
      COLLECTIONS.MEMBERS,
      [
        Query.equal('familyId', familyId),
        Query.equal('userId', currentUserId),
      ]
    );

    if (result.total > 0) {
      await databases.deleteDocument(
        DATABASE_ID,
        COLLECTIONS.MEMBERS,
        result.documents[0].$id
      );
    }

    // Update member count
    const family = await databases.getDocument(
      DATABASE_ID, COLLECTIONS.FAMILIES, familyId
    );
    await databases.updateDocument(
      DATABASE_ID, COLLECTIONS.FAMILIES, familyId,
      { memberCount: Math.max(0, (family.memberCount || 1) - 1) }
    );

    // Clear familyId from prefs
    await updatePrefs({ familyId: '' });
  } catch (error) {
    throw new Error(error.message || 'Failed to leave family');
  }
};