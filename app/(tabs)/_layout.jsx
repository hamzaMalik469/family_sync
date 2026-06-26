import { Tabs }       from 'expo-router';
import { Text, View, StyleSheet } from 'react-native';
import { useNotificationStore }   from '../../store/notificationStore';
import { useColors }              from '../../context/ThemeContext';
import Badge  from '../../components/common/Badge';

const TAB_CONFIG = {
  index:         { icon: '🏠', label: 'Home'    },
  lists:         { icon: '📋', label: 'Lists'   },
  notifications: { icon: '🔔', label: 'Alerts'  },
  profile:       { icon: '👤', label: 'Profile' },
};

function TabIcon({ name, focused }) {
  const { unreadCount } = useNotificationStore();
  const colors = useColors();
  const config = TAB_CONFIG[name] || {};
  const isNotif = name === 'notifications';

  return (
    <View style={styles.iconWrapper}>
      <Text style={[styles.icon, focused && { opacity: 1 }]}>
        {config.icon}
      </Text>
      {isNotif && unreadCount > 0 && (
        <Badge count={unreadCount} style={styles.badge} size={16} />
      )}
    </View>
  );
}

export default function TabLayout() {
  const colors = useColors();

  return (
    
    <Tabs
      screenOptions={({ route }) => ({
        headerShown:             false,
        tabBarActiveTintColor:   colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor:  colors.tabBarBorder,
          borderTopWidth:  1,
         
          height:          64,
        },
        tabBarLabelStyle: {
          fontSize:   11,
          fontWeight: '600',
        },
        tabBarIcon: ({ focused }) => (
          <TabIcon name={route.name} focused={focused} />
        ),
      })}
    >
      <Tabs.Screen name="index"         options={{ title: 'Home'    }} />
      <Tabs.Screen name="lists"         options={{ title: 'Lists'   }} />
      <Tabs.Screen name="notifications" options={{ title: 'Alerts'  }} />
      <Tabs.Screen name="profile"       options={{ title: 'Profile' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrapper: {
    position:       'relative',
    alignItems:     'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 24,
    opacity:  0.45,
  },
  badge: {
    position: 'absolute',
    top:      -4,
    right:    -8,
  },
});