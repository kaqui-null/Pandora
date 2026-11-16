import { useMemo } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

export const RING_TILT = 0.3; // achatamento vertical (visão inclinada)

interface RingSpec {
  r: number; // raio em unidades do raio do planeta
  w: number; // largura da faixa (px, antes da escala)
  rev: number; // voltas por ciclo (inteiro = laço contínuo)
  n: number; // partículas
  col: string;
  body: string;
}

export const RINGS: RingSpec[] = [
  { r: 1.32, w: 5, rev: 4, n: 16, col: '#F6E3BF', body: 'rgba(241,217,176,0.30)' },
  { r: 1.52, w: 10, rev: 3, n: 22, col: '#E8C088', body: 'rgba(226,184,124,0.38)' },
  { r: 1.78, w: 13, rev: 2, n: 26, col: '#D3A468', body: 'rgba(201,154,94,0.42)' },
  { r: 1.98, w: 3, rev: 2, n: 14, col: '#F7E6C6', body: 'rgba(243,224,188,0.28)' },
  { r: 2.14, w: 8, rev: 1, n: 24, col: '#DCB47A', body: 'rgba(216,174,114,0.34)' },
];

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
}

function SpinningDots({
  radius,
  spec,
  index,
  orbit,
  s,
}: {
  radius: number;
  spec: RingSpec;
  index: number;
  orbit: SharedValue<number>;
  s: number;
}) {
  const dots = useMemo(() => {
    const rnd = seeded(97 + index * 31);
    return Array.from({ length: spec.n }, (_, i) => ({
      a: (i / spec.n) * Math.PI * 2 + rnd() * 0.3,
      d: (2.4 + rnd() * 2.6) * s,
      o: 0.5 + rnd() * 0.5,
    }));
  }, [spec.n, index, s]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scaleY: RING_TILT }, { rotate: `${(orbit.value % 1) * 360 * spec.rev}deg` }],
  }));

  return (
    <Animated.View
      style={[{ position: 'absolute', left: 0, top: 0, width: radius * 2, height: radius * 2 }, style]}>
      {dots.map((d, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: radius + radius * Math.cos(d.a) - d.d / 2,
            top: radius + radius * Math.sin(d.a) - d.d / 2,
            width: d.d,
            height: d.d,
            borderRadius: d.d,
            backgroundColor: spec.col,
            opacity: d.o,
            boxShadow: `0 0 ${d.d * 1.5}px ${spec.col}99`,
          }}
        />
      ))}
    </Animated.View>
  );
}

/** Todos os anéis (corpo fixo + poeira girando). Renderizado duas vezes: metade de trás e metade da frente. */
export function RingLayer({ A, R, s, orbit }: { A: number; R: number; s: number; orbit: SharedValue<number> }) {
  return (
    <View style={{ position: 'absolute', left: 0, top: 0, width: A, height: A }}>
      {RINGS.map((spec, i) => {
        const radius = spec.r * R;
        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: A / 2 - radius,
              top: A / 2 - radius,
              width: radius * 2,
              height: radius * 2,
            }}>
            <View
              style={{
                width: radius * 2,
                height: radius * 2,
                borderRadius: radius,
                borderWidth: Math.max(1, spec.w * s),
                borderColor: spec.body,
                transform: [{ scaleY: RING_TILT }],
              }}
            />
            <SpinningDots radius={radius} spec={spec} index={i} orbit={orbit} s={s} />
          </View>
        );
      })}
    </View>
  );
}

/** Metade de cima (atrás do planeta) ou de baixo (na frente). */
export function RingHalf({
  half,
  A,
  R,
  s,
  orbit,
}: {
  half: 'back' | 'front';
  A: number;
  R: number;
  s: number;
  orbit: SharedValue<number>;
}) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        top: half === 'back' ? 0 : A / 2,
        width: A,
        height: A / 2,
        overflow: 'hidden',
        opacity: half === 'back' ? 0.8 : 1,
      }}>
      <View style={{ position: 'absolute', left: 0, top: half === 'back' ? 0 : -A / 2, width: A, height: A }}>
        <RingLayer A={A} R={R} s={s} orbit={orbit} />
      </View>
    </View>
  );
}
