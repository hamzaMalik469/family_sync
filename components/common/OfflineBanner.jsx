import { useEffect, useRef, useState } from 'react';
import { Animated, Text, StyleSheet, View } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { useColors } from '../../context/ThemeContext';

const OfflineBanner = () => {
  const colors = useColors();
  const [isOffline, setIsOffline]     = useState(false);
  const [wasOffline, setWasOffline]   = useState(false);
  const [showBack, setShowBack]       = useState(false);
  const slideAnim = useRef(new Animated.Value(-50)).current;

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const offline = !state.isConnected;

      if (offline && !isOffline) {
        // Just went offline
        setIsOffline(true);
        setWasOffline(true);
        setShowBack(false);
        slideIn();
      } else if (!offline && isOffline) {
        // Just came back online
        setIsOffline(false);
        if (wasOffline) {
          setShowBack(true);
          setTimeout(() => {
            setShowBack(false);
            slideOut();
          }, 2500);
        } else {
          slideOut();
        }
      }
    });

    return () => unsubscribe();
  }, [isOffline, wasOffline]);

  const slideIn = () => {
    Animated.spring(slideAnim, {
      toValue:         0,
      tension:         80,
      friction:        10,
      useNativeDriver: true,
    }).start();
  };

  const slideOut = () => {
    Animated.timing(slideAnim, {
      toValue:         -50,
      duration:        300,
      useNativeDriver: true,
    }).start();
  };

  if (!isOffline && !showBack) return null;

  return (
    <Animated.View
      style={[
        styles.banner,
        {
          backgroundColor: showBack ? colors.success : colors.warning,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Text style={styles.icon}>
        {showBack ? '✅' : '📡'}
      </Text>
      <Text style={styles.text}>
        {showBack
          ? 'Back online — syncing...'
          : 'No internet connection'}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection:     'row',
    alignItems:        'center',
    justifyContent:    'center',
    gap:               8,
    paddingVertical:   10,
    paddingHorizontal: 20,
    zIndex:            9999,
  },
  icon: {
    fontSize: 16,
  },
  text: {
    fontSize:   13,
    fontWeight: '600',
    color:      '#FFFFFF',
  },
});

export default OfflineBanner;