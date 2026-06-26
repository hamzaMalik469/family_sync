import { useRef, useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

// Simple confetti using animated dots
// (replace with react-native-confetti-cannon if installed correctly)
import { Animated, Text } from 'react-native';

const COLORS = ['#4A90E2', '#5CB85C', '#F5A623', '#E74C3C', '#9B59B6', '#4ECDC4'];
const EMOJIS = ['🎉', '⭐', '✨', '🎊', '🌟', '💫'];

const ConfettiPiece = ({ delay, color, emoji, startX }) => {
  const translateY = useRef(new Animated.Value(-50)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity    = useRef(new Animated.Value(1)).current;
  const rotate     = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const randomX = (Math.random() - 0.5) * 200;

    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(translateY, {
          toValue:         SCREEN_H + 50,
          duration:        2000 + Math.random() * 1000,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue:         randomX,
          duration:        2000,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(1200),
          Animated.timing(opacity, {
            toValue:         0,
            duration:        800,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(rotate, {
          toValue:         3,
          duration:        2000,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={{
        position:  'absolute',
        top:       0,
        left:      startX,
        opacity,
        transform: [
          { translateY },
          { translateX },
          {
            rotate: rotate.interpolate({
              inputRange:  [0, 3],
              outputRange: ['0deg', '1080deg'],
            }),
          },
        ],
      }}
    >
      <Text style={{ fontSize: 24 }}>{emoji}</Text>
    </Animated.View>
  );
};

const ConfettiWrapper = ({ show, onDone }) => {
  const pieces = Array.from({ length: 20 }, (_, i) => ({
    id:     i,
    delay:  i * 80,
    color:  COLORS[i % COLORS.length],
    emoji:  EMOJIS[i % EMOJIS.length],
    startX: Math.random() * SCREEN_W,
  }));

  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onDone?.();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [show]);

  if (!show) return null;

  return (
    <View
      style={StyleSheet.absoluteFillObject}
      pointerEvents="none"
    >
      {pieces.map((p) => (
        <ConfettiPiece
          key={p.id}
          delay={p.delay}
          color={p.color}
          emoji={p.emoji}
          startX={p.startX}
        />
      ))}
    </View>
  );
};

export default ConfettiWrapper;