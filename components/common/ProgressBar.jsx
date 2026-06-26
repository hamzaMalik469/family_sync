import { useEffect, useRef } from 'react';
import { View, Animated, Text, StyleSheet } from 'react-native';
import Colors from '../../constants/colors';

const ProgressBar = ({
  progress  = 0,    // 0–100
  height    = 8,
  showLabel = false,
  style,
}) => {
  const animatedWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue:         Math.min(Math.max(progress, 0), 100),
      duration:        400,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const barColor =
    progress >= 100 ? Colors.success :
    progress >= 50  ? Colors.primary :
    progress >= 20  ? Colors.warning :
                      Colors.danger;

  return (
    <View style={[styles.wrapper, style]}>
      <View style={[styles.track, { height }]}>
        <Animated.View
          style={[
            styles.fill,
            {
              height,
              backgroundColor: barColor,
              width: animatedWidth.interpolate({
                inputRange:  [0, 100],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
      {showLabel && (
        <Text style={styles.label}>{Math.round(progress)}%</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
  },
  track: {
    flex:         1,
    backgroundColor: Colors.border,
    borderRadius: 100,
    overflow:     'hidden',
  },
  fill: {
    borderRadius: 100,
  },
  label: {
    fontSize:   12,
    color:      Colors.textSecondary,
    fontWeight: '600',
    minWidth:   36,
    textAlign:  'right',
  },
});

export default ProgressBar;