import { useEffect } from 'react';
import { Stack }     from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, View }       from 'react-native';
import * as SplashScreen          from 'expo-splash-screen';

import { useAuthStore }        from '../store/authStore';
import { checkStoredSession }  from '../services/authService';
import { useRouter }           from 'expo-router';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { registerForPushNotifications, addNotificationListeners } from '../services/pushService';
import OfflineBanner from '../components/common/OfflineBanner';

SplashScreen.preventAutoHideAsync();

// ── Inner layout (has access to ThemeContext) ─────────────────────
function AppLayout() {
  const { theme, isDark } = useTheme();
  const { setUser, clearUser } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const initApp = async () => {
      try {
        const user = await checkStoredSession();
        if (user) {
          setUser(user);
          const familyId = user.prefs?.familyId;
          router.replace(familyId ? '/(tabs)' : '/(auth)/join');

          // Register push notifications after login
          await registerForPushNotifications();
        } else {
          clearUser();
          router.replace('/onboarding');
        }
      } catch {
        clearUser();
        router.replace('/onboarding');
      } finally {
        await SplashScreen.hideAsync();
      }
    };

    initApp();

    // Listen for notifications
    const removeListeners = addNotificationListeners(
      (notification) => {
        // Notification received while app is open
        console.log('Notification received:', notification);
      },
      (response) => {
        // User tapped notification
        const data = response.notification.request.content.data;
        if (data?.listId) {
          router.push(`/list/${data.listId}`);
        }
      }
    );

    return removeListeners;
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <OfflineBanner />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="onboarding"           />
        <Stack.Screen name="(auth)"               />
        <Stack.Screen name="(tabs)"               />
        <Stack.Screen name="list/[id]"            />
        <Stack.Screen name="list/create"          />
        <Stack.Screen name="members/manage"       />
        <Stack.Screen name="profile/edit"         />
        <Stack.Screen name="profile/change-password" />
        <Stack.Screen name="+not-found"           />
      </Stack>
    </View>
  );
}

// ── Root layout (provides ThemeContext) ───────────────────────────
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.gestureRoot}>
      <ThemeProvider>
        <AppLayout />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  gestureRoot: { flex: 1 },
  root:        { flex: 1 },
});