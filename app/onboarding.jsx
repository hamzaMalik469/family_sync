import { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Dimensions, Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../constants/colors';
import Button from '../components/common/Button';

const { width: SCREEN_W } = Dimensions.get('window');

const SLIDES = [
  {
    id:       '1',
    emoji:    '🏠',
    title:    'One Home, One App',
    subtitle: 'Connect your entire family to shared lists and tasks — all in one place.',
    gradient: ['#4A90E2', '#5BA4F5'],
  },
  {
    id:       '2',
    emoji:    '⚡',
    title:    'Real-Time Updates',
    subtitle: 'See who added what and mark items as taken the moment it happens.',
    gradient: ['#5CB85C', '#6ECF6E'],
  },
  {
    id:       '3',
    emoji:    '🔒',
    title:    'Your Items, Your Control',
    subtitle: 'Only you can remove the items you added. Fair and simple for everyone.',
    gradient: ['#9B59B6', '#B07DD6'],
  },
];

export default function Onboarding() {
  const router     = useRouter();
  const [current, setCurrent] = useState(0);
  const flatRef    = useRef(null);

  const goNext = () => {
    if (current < SLIDES.length - 1) {
      flatRef.current?.scrollToIndex({ index: current + 1, animated: true });
      setCurrent(current + 1);
    } else {
      router.replace('/(auth)/login');
    }
  };

  const skip = () => router.replace('/(auth)/login');

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_W);
          setCurrent(index);
        }}
        renderItem={({ item }) => (
          <LinearGradient
            colors={item.gradient}
            style={styles.slide}
          >
            <Text style={styles.emoji}>{item.emoji}</Text>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </LinearGradient>
        )}
        keyExtractor={(item) => item.id}
      />

      {/* Dot indicators */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i === current && styles.dotActive,
            ]}
          />
        ))}
      </View>

      {/* Navigation */}
      <View style={styles.nav}>
        <TouchableOpacity onPress={skip} style={styles.skipBtn}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

        <Button
          title={current === SLIDES.length - 1 ? 'Get Started →' : 'Next →'}
          onPress={goNext}
          fullWidth={false}
          style={styles.nextBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex:            1,
    backgroundColor: Colors.background,
  },
  slide: {
    width:           SCREEN_W,
    flex:            1,
    alignItems:      'center',
    justifyContent:  'center',
    paddingHorizontal: 40,
    paddingBottom:   80,
    gap:             24,
  },
  emoji: {
    fontSize: 90,
  },
  title: {
    fontSize:   30,
    fontWeight: '800',
    color:      Colors.textWhite,
    textAlign:  'center',
  },
  subtitle: {
    fontSize:   16,
    color:      'rgba(255,255,255,0.88)',
    textAlign:  'center',
    lineHeight: 26,
  },
  dots: {
    flexDirection:  'row',
    justifyContent: 'center',
    gap:            8,
    paddingTop:     20,
  },
  dot: {
    width:        8,
    height:       8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  dotActive: {
    width:           24,
    backgroundColor: Colors.primary,
  },
  nav: {
    flexDirection:     'row',
    alignItems:        'center',
    justifyContent:    'space-between',
    paddingHorizontal: 24,
    paddingVertical:   24,
  },
  skipBtn: {
    padding: 10,
  },
  skipText: {
    fontSize:   15,
    color:      Colors.textSecondary,
    fontWeight: '500',
  },
  nextBtn: {
    paddingHorizontal: 28,
  },
});