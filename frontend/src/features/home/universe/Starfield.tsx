import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { useLoop } from '../motion';

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TINTS = ['#FFFFFF', '#FFE6BD', '#C4F0F0', '#FFFFFF'];

interface Star {
  x: number;
  y: number;
  s: number;
  c: string;
  g: number;
}

function makeStars(count: number, seed: number, minS: number, maxS: number): Star[] {
  const r = rng(seed);
  return Array.from({ length: count }, (_, i) => ({
    x: r(),
    y: r(),
    s: minS + r() * (maxS - minS),
    c: TINTS[Math.floor(r() * TINTS.length)],
    g: i % 3,
  }));
}

interface LayerProps {
  w: number;
  h: number;
  stars: Star[];
  /** segundos para atravessar a tela (deriva lenta) */
  drift: number;
  /** quanto o mouse desloca esta camada (px) */
  parallax: number;
  glow: number;
  mx: SharedValue<number>;
  my: SharedValue<number>;
}

/** Grupo de estrelas que pulsa junto (3 grupos por camada = cintilar sem custo alto). */
function TwinkleGroup({ g, w, h, stars, glow }: { g: number; w: number; h: number; stars: Star[]; glow: number }) {
  const t = useLoop(2200 + g * 900, { yoyo: true, phase: g * 0.33 });
  const style = useAnimatedStyle(() => ({ opacity: 0.35 + t.value * 0.65 }));
  const mine = stars.filter((s) => s.g === g);
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      {[0, 1].map((copy) =>
        mine.map((s, i) => (
          <View
            key={`${copy}-${i}`}
            style={{
              position: 'absolute',
              left: s.x * w + copy * w,
              top: s.y * h,
              width: s.s,
              height: s.s,
              borderRadius: 999,
              backgroundColor: s.c,
              boxShadow: glow > 0 ? `0 0 ${s.s * glow}px ${s.s * 0.5}px ${s.c}88` : undefined,
            }}
          />
        )),
      )}
    </Animated.View>
  );
}

function StarLayer({ w, h, stars, drift, parallax, glow, mx, my }: LayerProps) {
  const t = useLoop(drift * 1000);
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: -(t.value % 1) * w - mx.value * parallax },
      { translateY: -my.value * parallax * 0.6 },
    ],
  }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: w * 2, height: h }, style]}>
      {[0, 1, 2].map((g) => (
        <TwinkleGroup key={g} g={g} w={w} h={h} stars={stars} glow={glow} />
      ))}
    </Animated.View>
  );
}

/** Três camadas de estrelas com profundidade: derivam em velocidades diferentes e reagem ao mouse. */
export function Starfield({
  w,
  h,
  mx,
  my,
}: {
  w: number;
  h: number;
  mx: SharedValue<number>;
  my: SharedValue<number>;
}) {
  const far = useMemo(() => makeStars(90, 11, 1, 1.6), []);
  const mid = useMemo(() => makeStars(42, 23, 1.6, 2.4), []);
  const near = useMemo(() => makeStars(16, 37, 2.4, 3.6), []);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <StarLayer w={w} h={h} stars={far} drift={260} parallax={6} glow={0} mx={mx} my={my} />
      <StarLayer w={w} h={h} stars={mid} drift={140} parallax={14} glow={3} mx={mx} my={my} />
      <StarLayer w={w} h={h} stars={near} drift={80} parallax={28} glow={5} mx={mx} my={my} />
    </View>
  );
}
