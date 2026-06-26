import { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet, View } from 'react-native';
import Colors from '../../constants/colors';

const LiveActivityBanner = ({ message, onDismiss }) => {
  const slideAnim = useRef(new Animated.Value(-60)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Slide in
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue:         0,
        tension:         80,
        friction:        12,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue:         1,
        duration:        300,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto dismiss after 3s
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue:         -60,
          duration:        250,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue:         0,
          duration:        250,
          useNativeDriver: true,
        }),
      ]).start(() => onDismiss?.());
    }, 3000);

    return () => clearTimeout(timer);
  }, [message]);

  return (
    <Animated.View
      style={[
        styles.banner,
        {
          transform: [{ translateY: slideAnim }],
          opacity:   opacityAnim,
        },
      ]}
    >
      <View style={styles.dot} />
      <Text style={styles.text} numberOfLines={1}>{message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             10,
    marginHorizontal: 16,
    marginBottom:    8,
    backgroundColor: Colors.primaryLight,
    borderRadius:    12,
    paddingVertical:   10,
    paddingHorizontal: 14,
    borderWidth:     1,
    borderColor:     Colors.primary + '40',
  },
  dot: {
    width:           8,
    height:          8,
    borderRadius:    4,
    backgroundColor: Colors.success,
  },
  text: {
    flex:       1,
    fontSize:   13,
    color:      Colors.primary,
    fontWeight: '600',
  },
});

export default LiveActivityBanner;