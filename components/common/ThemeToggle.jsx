import { TouchableOpacity, Animated, StyleSheet, View } from 'react-native';
import { useRef, useEffect }  from 'react';
import { useTheme, useColors } from '../../context/ThemeContext';

const ThemeToggle = ({ size = 52, style }) => {
  const { isDark, toggleTheme } = useTheme();
  const colors = useColors();

  const slideAnim = useRef(new Animated.Value(isDark ? 1 : 0)).current;
  const bgAnim    = useRef(new Animated.Value(isDark ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue:         isDark ? 1 : 0,
        tension:         120,
        friction:        10,
        useNativeDriver: false,
      }),
      Animated.timing(bgAnim, {
        toValue:         isDark ? 1 : 0,
        duration:        250,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isDark]);

  const trackW  = size * 1.8;
  const thumbSz = size * 0.76;
  const padding = (size - thumbSz) / 2;

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      activeOpacity={0.85}
      style={style}
    >
      <Animated.View
        style={[
          styles.track,
          {
            width:  trackW,
            height: size,
            borderRadius: size / 2,
            backgroundColor: bgAnim.interpolate({
              inputRange:  [0, 1],
              outputRange: ['#E9ECEF', '#2C3E6B'],
            }),
          },
        ]}
      >
        <Animated.Text
          style={[
            styles.thumb,
            {
              width:        thumbSz,
              height:       thumbSz,
              borderRadius: thumbSz / 2,
              fontSize:     thumbSz * 0.55,
              lineHeight:   thumbSz,
              transform: [{
                translateX: slideAnim.interpolate({
                  inputRange:  [0, 1],
                  outputRange: [padding, trackW - thumbSz - padding],
                }),
              }],
            },
          ]}
        >
          {isDark ? '🌙' : '☀️'}
        </Animated.Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  track: {
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  thumb: {
    textAlign:      'center',
    backgroundColor: '#FFFFFF',
    shadowColor:    '#000',
    shadowOffset:   { width: 0, height: 2 },
    shadowOpacity:  0.15,
    shadowRadius:   4,
    elevation:      3,
    overflow:       'hidden',
  },
});

export default ThemeToggle;