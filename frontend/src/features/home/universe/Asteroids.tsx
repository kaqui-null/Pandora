import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useLoop } from '../motion';

interface Rock {
  y0: number;
  y1: number;
  size: number;
  dur: number;
  phase: number;
  dir: 1 | -1;
  spin: number;
  tone: string;
}

const BACK: Rock[] = [
  { y0: 0.14, y1: 0.3, size: 7, dur: 48, phase: 0.1, dir: 1, spin: 2, tone: '#6E5C4C' },
  { y0: 0.64, y1: 0.5, size: 11, dur: 72, phase: 0.55, dir: -1, spin: 1, tone: '#5D5047' },
  { y0: 0.36, y1: 0.58, size: 5, dur: 36, phase: 0.8, dir: 1, spin: 3, tone: '#80695A' },
  { y0: 0.9, y1: 0.72, size: 9, dur: 86, phase: 0.3, dir: -1, spin: 1, tone: '#6A5A4E' },
  { y0: 0.22, y1: 0.12, size: 4, dur: 30, phase: 0.65, dir: -1, spin: 4, tone: '#8A7261' },
  { y0: 0.52, y1: 0.76, size: 13, dur: 110, phase: 0.9, dir: 1, spin: 1, tone: '#52463F' },
  { y0: 0.78, y1: 0.92, size: 6, dur: 56, phase: 0.2, dir: 1, spin: 2, tone: '#76624F' },
];

const FRONT: Rock[] = [
  { y0: 0.46, y1: 0.66, size: 20, dur: 96, phase: 0.4, dir: 1, spin: 1, tone: '#4B4039' },
  { y0: 0.32, y1: 0.18, size: 26, dur: 140, phase: 0.05, dir: -1, spin: 1, tone: '#41372F' },
];

function Asteroid({ rock, w, h }: { rock: Rock; w: number; h: number }) {
  const t = useLoop(rock.dur * 1000, { phase: rock.phase });
  const { size, dir, y0, y1, spin } = rock;
  const style = useAnimatedStyle(() => {
    const p = t.value % 1;
    const x = dir > 0 ? -80 + p * (w + 160) : w + 80 - p * (w + 160);
    return {
      transform: [
        { translateX: x },
        { translateY: y0 * h + (y1 - y0) * h * p },
        { rotate: `${p * 360 * spin}deg` },
      ],
    };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: 0,
          top: 0,
          width: size * 1.25,
          height: size,
          backgroundColor: rock.tone,
          borderTopLeftRadius: size * 0.5,
          borderTopRightRadius: size * 0.3,
          borderBottomRightRadius: size * 0.46,
          borderBottomLeftRadius: size * 0.34,
          boxShadow: `inset ${-size * 0.2}px ${-size * 0.2}px ${size * 0.3}px rgba(0,0,0,0.7), inset ${size * 0.08}px ${size * 0.08}px ${size * 0.14}px rgba(255,220,180,0.22), 0 0 ${size * 0.8}px rgba(255,190,120,0.10)`,
        },
        style,
      ]}
    />
  );
}

export function Asteroids({ w, h, layer }: { w: number; h: number; layer: 'back' | 'front' }) {
  const rocks = layer === 'back' ? BACK : FRONT;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: layer === 'front' ? 40 : 1 }]}>
      {rocks.map((r, i) => (
        <Asteroid key={i} rock={r} w={w} h={h} />
      ))}
    </View>
  );
}
