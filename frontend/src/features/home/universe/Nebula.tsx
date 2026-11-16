import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useLoop } from '../motion';

function Cloud({
  x,
  y,
  size,
  color,
  dur,
  phase,
}: {
  x: number;
  y: number;
  size: number;
  color: string;
  dur: number;
  phase: number;
}) {
  const t = useLoop(dur, { yoyo: true, phase });
  const style = useAnimatedStyle(() => ({
    opacity: 0.6 + t.value * 0.4,
    transform: [{ translateX: (t.value - 0.5) * 60 }, { translateY: (0.5 - t.value) * 24 }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: `${x * 100}%`,
          top: `${y * 100}%`,
          width: size,
          height: size,
          marginLeft: -size / 2,
          marginTop: -size / 2,
          borderRadius: size / 2,
          boxShadow: `0 0 ${size * 0.8}px ${size * 0.3}px ${color}`,
        },
        style,
      ]}
    />
  );
}

/** Nuvens de gás distantes que ondulam devagar. */
export function Nebula({ scale }: { scale: number }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Cloud x={0.72} y={0.35} size={300 * scale} color="rgba(245,174,75,0.11)" dur={16000} phase={0.1} />
      <Cloud x={0.42} y={0.78} size={260 * scale} color="rgba(73,184,184,0.09)" dur={21000} phase={0.6} />
      <Cloud x={0.12} y={0.3} size={240 * scale} color="rgba(120,84,210,0.08)" dur={24000} phase={0.3} />
      <Cloud x={0.92} y={0.88} size={220 * scale} color="rgba(233,122,178,0.07)" dur={19000} phase={0.8} />
    </View>
  );
}
