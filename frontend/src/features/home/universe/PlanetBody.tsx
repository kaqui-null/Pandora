import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useLoop } from '../motion';

export interface Band {
  y: number;
  h: number;
  color: string;
}
export interface Crater {
  x: number;
  y: number;
  r: number;
}

/** Faixas uniformes a partir de uma lista de cores. */
export const evenBands = (colors: string[]): Band[] =>
  colors.map((color, i) => ({ y: i / colors.length, h: 1 / colors.length, color }));

/** Faixa de nuvens: manchas claras deslizam, dando a sensação de rotação do planeta. */
function BandRow({ size, band, index, blotch }: { size: number; band: Band; index: number; blotch: string }) {
  const t = useLoop(80000 / (0.6 + ((index * 37) % 10) / 10), { phase: (index * 0.17) % 1 });
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: -(t.value % 1) * size }] }));
  const h = band.h * size;
  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        top: band.y * size,
        width: size,
        height: h + 1,
        backgroundColor: band.color,
        overflow: 'hidden',
      }}>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: size * 2, height: h }, style]}>
        {[0.1 + (index % 3) * 0.06, 0.58].flatMap((p, j) =>
          [0, 1].map((k) => (
            <View
              key={`${j}-${k}`}
              style={{
                position: 'absolute',
                left: (p + k) * size,
                top: h * (j ? 0.25 : 0.15),
                width: size * (j ? 0.24 : 0.34),
                height: h * (j ? 0.45 : 0.62),
                borderRadius: h,
                backgroundColor: blotch,
              }}
            />
          )),
        )}
      </Animated.View>
    </View>
  );
}

interface PlanetBodyProps {
  size: number;
  base: string;
  glow: string;
  bands?: Band[];
  craters?: Crater[];
  blotch?: string;
}

export function PlanetBody({
  size,
  base,
  glow,
  bands = [],
  craters = [],
  blotch = 'rgba(255,240,210,0.26)',
}: PlanetBodyProps) {
  return (
    <View pointerEvents="none" style={{ width: size, height: size }}>
      {/* halo atmosférico */}
      <View
        style={[
          StyleSheet.absoluteFill,
          { borderRadius: size / 2, boxShadow: `0 0 ${size * 0.45}px ${size * 0.04}px ${glow}` },
        ]}
      />
      <View
        style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: base }}>
        {bands.map((b, i) => (
          <BandRow key={i} size={size} band={b} index={i} blotch={blotch} />
        ))}
        {craters.map((c, i) => (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: (c.x - c.r) * size,
              top: (c.y - c.r) * size,
              width: c.r * 2 * size,
              height: c.r * 2 * size,
              borderRadius: c.r * size,
              backgroundColor: 'rgba(0,0,0,0.22)',
              boxShadow: `inset ${c.r * size * 0.3}px ${c.r * size * 0.3}px ${c.r * size * 0.45}px rgba(0,0,0,0.65), ${c.r * size * 0.12}px ${c.r * size * 0.12}px 0 rgba(255,235,210,0.07)`,
            }}
          />
        ))}
        {/* sombra do terminador + luz de borda */}
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: size / 2,
              boxShadow: `inset ${-size * 0.16}px ${-size * 0.08}px ${size * 0.3}px ${size * 0.02}px rgba(0,0,0,0.85), inset ${size * 0.03}px ${size * 0.03}px ${size * 0.08}px rgba(255,236,200,0.2)`,
            },
          ]}
        />
      </View>
    </View>
  );
}
