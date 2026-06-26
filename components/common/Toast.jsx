import { useEffect, useRef } from 'react';
import {
  Animated, Text, StyleSheet, View, TouchableOpacity,
} from 'react-native';
import Colors from '../../constants/colors';

const TOAST_TYPES = {
  success: { bg: Colors.success,      icon: '✅' },
  error:   { bg: Colors.danger,       icon: '❌' },
  warning: { bg: Colors.warning,      icon: '⚠️'  },
  info:    { bg: Colors.primary,      icon: 'ℹ️'  },
};

const Toast = ({ visible, message, type = 'info', onHide, duration = 3000 }) => {
  const opacity   = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity,    { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 0, duration: 250, useNativeDriver: true }),
      ]).start();

      const timer = setTimeout(() => {
        hideToast();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  const hideToast = () => {
    Animated.parallel([
      Animated.timing(opacity,    { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 30, duration: 200, useNativeDriver: true }),
    ]).start(() => onHide?.());
  };

  if (!visible) return null;

  const toastType = TOAST_TYPES[type] || TOAST_TYPES.info;

  return (
    <Animated.View
      style={[
        styles.container,
        { backgroundColor: toastType.bg, opacity, transform: [{ translateY }] },
      ]}
    >
      <Text style={styles.icon}>{toastType.icon}</Text>
      <Text style={styles.message} numberOfLines={2}>{message}</Text>
      <TouchableOpacity onPress={hideToast} style={styles.close}>
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position:        'absolute',
    bottom:          100,
    left:            20,
    right:           20,
    flexDirection:   'row',
    alignItems:      'center',
    borderRadius:    14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap:             10,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 4 },
    shadowOpacity:   0.2,
    shadowRadius:    8,
    elevation:       8,
    zIndex:          9999,
  },
  icon: {
    fontSize: 18,
  },
  message: {
    flex:       1,
    fontSize:   14,
    color:      Colors.textWhite,
    fontWeight: '500',
  },
  close: {
    padding: 4,
  },
  closeText: {
    color:    Colors.textWhite,
    fontSize: 14,
    fontWeight: '700',
  },
});

export default Toast;