import { account, ID } from './appwrite';
import { databases } from './appwrite';
import { DATABASE_ID, COLLECTIONS } from '../constants/appwrite';
import Colors from '../constants/colors';
import * as SecureStore from 'expo-secure-store';

const SESSION_KEY = 'familysync_session';

// ── Get random avatar color ──────────────────────────────────────
const getRandomAvatarColor = () => {
  const colors = Colors.avatarColors;
  return colors[Math.floor(Math.random() * colors.length)];
};

// ── REGISTER ─────────────────────────────────────────────────────
export const registerUser = async ({ name, email, password, role = 'parent' }) => {
  try {
    // 1. Create Appwrite auth account
    const newAccount = await account.create(
      ID.unique(),
      email.trim(),
      password,
      name.trim()
    );

    // 2. Create session
    await account.createEmailPasswordSession(email.trim(), password);

    // 3. Save session
    const session = await account.getSession('current');
    await SecureStore.setItemAsync(SESSION_KEY, session.$id);

    // 4. Set user preferences (avatar color + role)
    await account.updatePrefs({
      avatarColor: getRandomAvatarColor(),
      role,
      familyId: '',
    });

    return { success: true, userId: newAccount.$id };
  } catch (error) {
    throw new Error(error.message || 'Registration failed');
  }
};

// ── LOGIN ─────────────────────────────────────────────────────────
export const loginUser = async ({ email, password }) => {
  try {
    await account.createEmailPasswordSession(email.trim(), password);
    const session = await account.getSession('current');
    await SecureStore.setItemAsync(SESSION_KEY, session.$id);
    const user = await account.get();
    return user;
  } catch (error) {
    if (error.code === 401) {
      throw new Error('Invalid email or password');
    }
    throw new Error(error.message || 'Login failed');
  }
};

// ── CHECK STORED SESSION ─────────────────────────────────────────
export const checkStoredSession = async () => {
  try {
    const sessionId = await SecureStore.getItemAsync(SESSION_KEY);
    if (!sessionId) return null;
    const user = await account.get();
    return user;
  } catch {
    await SecureStore.deleteItemAsync(SESSION_KEY);
    return null;
  }
};

// ── GET CURRENT USER ─────────────────────────────────────────────
export const getCurrentUser = async () => {
  try {
    return await account.get();
  } catch {
    return null;
  }
};

// ── LOGOUT ───────────────────────────────────────────────────────
export const logoutUser = async () => {
  try {
    await account.deleteSession('current');
  } catch {
    // Session may already be expired
  } finally {
    await SecureStore.deleteItemAsync(SESSION_KEY);
  }
};

// ── UPDATE PROFILE ───────────────────────────────────────────────
export const updateProfile = async ({ name }) => {
  try {
    return await account.updateName(name.trim());
  } catch (error) {
    throw new Error(error.message || 'Failed to update profile');
  }
};

// ── UPDATE PREFERENCES ───────────────────────────────────────────
export const updatePrefs = async (prefs) => {
  try {
    const current = await account.getPrefs();
    return await account.updatePrefs({ ...current, ...prefs });
  } catch (error) {
    throw new Error(error.message || 'Failed to update preferences');
  }
};

// ── UPDATE PASSWORD ───────────────────────────────────────────────
export const updatePassword = async ({ oldPassword, newPassword }) => {
  try {
    return await account.updatePassword(newPassword, oldPassword);
  } catch (error) {
    throw new Error(error.message || 'Failed to update password');
  }
};