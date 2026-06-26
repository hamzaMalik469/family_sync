import { useRef } from 'react';
import {
  Animated,
  PanResponder,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import Colors from '../../constants/colors';

const SWIPE_THRESHOLD = 80;

const SwipeableRow = ({
  children,
  onSwipeLeft,
  onSwipeRight,
  leftLabel  = '✅ Take',
  rightLabel = '🗑️ Delete',
  leftColor  = Colors.success,
  rightColor = Colors.danger,
  disabled   = false,
}) => {
  const translateX  = useRef(new Animated.Value(0)).current;
  const triggered   = useRef(false);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) =>
        !disabled && Math.abs(gs.dx) > Math.abs(gs.dy) && Math.abs(gs.dx) > 10,

      onPanResponderMove: (_, gs) => {
        // Only allow swipe right (positive dx) for take action
        if (gs.dx > 0) {
          translateX.setValue(Math.min(gs.dx, 130));
        }
        // Trigger haptic at threshold
        if (gs.dx > SWIPE_THRESHOLD && !triggered.current) {
          triggered.current = true;
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        if (gs.dx < SWIPE_THRESHOLD) {
          triggered.current = false;
        }
      },

      onPanResponderRelease: (_, gs) => {
        if (gs.dx > SWIPE_THRESHOLD && onSwipeRight) {
          // Complete the swipe
          Animated.timing(translateX, {
            toValue:         130,
            duration:        150,
            useNativeDriver: true,
          }).start(() => {
            onSwipeRight();
            // Reset
            Animated.spring(translateX, {
              toValue:         0,
              tension:         80,
              friction:        10,
              useNativeDriver: true,
            }).start();
          });
        } else {
          // Snap back
          Animated.spring(translateX, {
            toValue:         0,
            tension:         80,
            friction:        10,
            useNativeDriver: true,
          }).start();
        }
        triggered.current = false;
      },
    })
  ).current;

  return (
    <View style={styles.container}>
      {/* Background action (revealed on swipe right) */}
      <Animated.View
        style={[
          styles.leftAction,
          { backgroundColor: leftColor },
          {
            opacity: translateX.interpolate({
              inputRange:  [0, 40],
              outputRange: [0, 1],
              extrapolate: 'clamp',
            }),
          },
        ]}
      >
        <Text style={styles.actionLabel}>{leftLabel}</Text>
      </Animated.View>

      {/* Swipeable content */}
      <Animated.View
        style={{ transform: [{ translateX }] }}
        {...panResponder.panHandlers}
      >
        {children}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  leftAction: {
    position:       'absolute',
    left:           16,
    top:            0,
    bottom:         8,
    width:          100,
    borderRadius:   16,
    justifyContent: 'center',
    paddingLeft:    16,
  },
  actionLabel: {
    color:      Colors.textWhite,
    fontWeight: '700',
    fontSize:   14,
  },
});

export default SwipeableRow;