import * as Notifications from 'expo-notifications';
import * as Device        from 'expo-device';
import { Platform }       from 'react-native';
import { account }        from './appwrite';
import { updatePrefs }    from './authService';

// ── Configure notification appearance ────────────────────────────
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge:  true,
  }),
});

// ── Register for push notifications ──────────────────────────────
export const registerForPushNotifications = async () => {
  // Must be a real device
  if (!Device.isDevice) {
    console.log('Push notifications require a physical device');
    return null;
  }

  // Check / request permissions
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Push notification permission denied');
    return null;
  }

  // Android channel setup
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('familysync', {
      name:       'FamilySync',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#4A90E2',
    });
  }

  // Get Expo push token
  try {
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
    });

    // Save token to Appwrite user prefs
    await updatePrefs({ expoPushToken: tokenData.data });

    console.log('Push token registered:', tokenData.data);
    return tokenData.data;
  } catch (error) {
    console.log('Failed to get push token:', error.message);
    return null;
  }
};

// ── Send local notification (for testing) ────────────────────────
export const sendLocalNotification = async ({ title, body, data }) => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
      sound: true,
    },
    trigger: null, // Show immediately
  });
};

// ── Get notification badge count ──────────────────────────────────
export const setBadgeCount = async (count) => {
  try {
    await Notifications.setBadgeCountAsync(count);
  } catch {}
};

// ── Clear all notifications ───────────────────────────────────────
export const clearAllNotifications = async () => {
  try {
    await Notifications.dismissAllNotificationsAsync();
    await Notifications.setBadgeCountAsync(0);
  } catch {}
};

// ── Add notification listeners ────────────────────────────────────
export const addNotificationListeners = (
  onReceive,
  onResponse
) => {
  const receiveListener = Notifications.addNotificationReceivedListener(
    onReceive
  );
  const responseListener = Notifications.addNotificationResponseReceivedListener(
    onResponse
  );

  return () => {
    receiveListener.remove();
    responseListener.remove();
  };
};