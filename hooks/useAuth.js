import { useCallback } from 'react';
import { useRouter }   from 'expo-router';
import { useAuthStore }  from '../store/authStore';
import { useFamilyStore} from '../store/familyStore';
import {
  loginUser,
  registerUser,
  logoutUser,
  updateProfile,
  updatePrefs,
} from '../services/authService';

export const useAuth = () => {
  const router = useRouter();
  const { setUser, clearUser, setLoading, user, isLoggedIn } = useAuthStore();
  const { clearFamily } = useFamilyStore();

  // ── Login ─────────────────────────────────────────────
  const login = useCallback(async ({ email, password }) => {
    setLoading(true);
    try {
      const loggedUser = await loginUser({ email, password });
      setUser(loggedUser);

      // Route based on whether user has a family
      const familyId = loggedUser.prefs?.familyId;
      if (familyId) {
        router.replace('/(tabs)');
      } else {
        router.replace('/(auth)/join');
      }
      return { success: true };
    } catch (error) {
      setLoading(false);
      return { success: false, error: error.message };
    }
  }, []);

  // ── Register ──────────────────────────────────────────
  const register = useCallback(async ({ name, email, password, role }) => {
    setLoading(true);
    try {
      await registerUser({ name, email, password, role });
      const { getCurrentUser } = await import('../services/authService');
      const newUser = await getCurrentUser();
      setUser(newUser);
      router.replace('/(auth)/join');
      return { success: true };
    } catch (error) {
      setLoading(false);
      return { success: false, error: error.message };
    }
  }, []);

  // ── Logout ────────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      clearUser();
      clearFamily();
      router.replace('/(auth)/login');
    }
  }, []);

  // ── Update Profile ────────────────────────────────────
  const updateUserProfile = useCallback(async ({ name }) => {
    try {
      const updated = await updateProfile({ name });
      setUser(updated);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }, []);

  return {
    user,
    isLoggedIn,
    login,
    register,
    logout,
    updateUserProfile,
  };
};