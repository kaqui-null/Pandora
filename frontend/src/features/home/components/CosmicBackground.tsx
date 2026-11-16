
import { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const STARS = [
  { x: '8%', y: '12%', size: 2 },
  { x: '18%', y: '28%', size: 3 },
  { x: '31%', y: '9%', size: 2 },
  { x: '42%', y: '22%', size: 2 },
  { x: '55%', y: '11%', size: 3 },
  { x: '68%', y: '30%', size: 2 },
  { x: '82%', y: '14%', size: 2 },
  { x: '93%', y: '36%', size: 3 },
  { x: '12%', y: '53%', size: 2 },
  { x: '27%', y: '67%', size: 2 },
  { x: '48%', y: '48%', size: 3 },
  { x: '74%', y: '59%', size: 2 },
  { x: '89%', y: '72%', size: 2 },
  { x: '7%', y: '84%', size: 3 },
  { x: '38%', y: '89%', size: 2 },
  { x: '62%', y: '81%', size: 2 },
  { x: '95%', y: '92%', size: 2 },
];

function Nebula({
  color,
  size,
  top,
  left,
  duration,
}: {
  color: string;
  size: number;
  top: string;
  left: string;
  duration: number;
}) {
  const pulse = useSharedValue(0.7);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    pulse.value = withRepeat(
      withTiming(1, {
        duration,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true
    );
  }, [duration, pulse, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
    transform: [{ scale: 0.9 + pulse.value * 0.15 }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.nebula,
        {
          width: size,
          height: size,
          top: top as `${number}%`,
          left: left as `${number}%`,
          backgroundColor: color,
        },
        animatedStyle,
      ]}
    />
  );
}

function Star({
  x,
  y,
  size,
}: {
  x: string;
  y: string;
  size: number;
}) {
  const opacity = useSharedValue(0.55);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    opacity.value = withRepeat(
      withTiming(1, {
        duration: 1400 + size * 500,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true
    );
  }, [opacity, size, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: 0.75 + opacity.value * 0.4 }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.star,
        {
          left: x as `${number}%`,
          top: y as `${number}%`,
          width: size,
          height: size,
        },
        animatedStyle,
      ]}
    />
  );
}

export function CosmicBackground() {
  const { width } = useWindowDimensions();

  const isCompact = width < 600;

  const saturnWidth = isCompact ? 620 : Math.max(width * 0.82, 850);
  const saturnHeight = saturnWidth * 0.475;

  return (
    <View pointerEvents="none" style={styles.container}>
      <View style={styles.base} />

      <Nebula
        color="rgba(105, 48, 185, 0.22)"
        size={310}
        top="4%"
        left="-28%"
        duration={9000}
      />

      <Nebula
        color="rgba(37, 86, 177, 0.20)"
        size={350}
        top="37%"
        left="62%"
        duration={12000}
      />

      <Nebula
        color="rgba(133, 65, 164, 0.15)"
        size={280}
        top="70%"
        left="4%"
        duration={10500}
      />

      <Image
        source={require('../../../../assets/images/backgrounds/saturn-hero.jpg')}
        contentFit="contain"
        transition={900}
        cachePolicy="memory-disk"
        accessibilityLabel="Saturno em um cenário espacial"
        style={[
          styles.saturn,
          {
            width: saturnWidth,
            height: saturnHeight,
            top: isCompact ? 105 : 25,
            right: isCompact ? -230 : -100,
            opacity: isCompact ? 0.42 : 0.78,
          },
        ]}
      />

      <View
        style={[
          styles.saturnShade,
          {
            top: isCompact ? 105 : 25,
            right: isCompact ? -230 : -100,
            width: saturnWidth,
            height: saturnHeight,
          },
        ]}
      />

      {STARS.map((star, index) => (
        <Star key={index} {...star} />
      ))}

      <View style={styles.bottomShade} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    backgroundColor: '#080611',
  },
  base: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#080611',
  },
  nebula: {
    position: 'absolute',
    borderRadius: 999,
  },
  saturn: {
    position: 'absolute',
  },
  saturnShade: {
    position: 'absolute',
    backgroundColor: 'rgba(8, 6, 17, 0.10)',
  },
  star: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    shadowColor: '#C5A7FF',
    shadowOpacity: 0.9,
    shadowRadius: 7,
    elevation: 3,
  },
  bottomShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(8, 6, 17, 0.12)',
  },
});
