import { useRouter, type Href } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { useLoop } from '../motion';
import { palette, withAlpha } from '../theme';

export interface PlanetShellProps {
  label: string;
  subtitle: string;
  accent: string;
  route: Href;
  cx: number;
  cy: number;
  hitW: number;
  hitH: number;
  /** distância do centro até o topo visível do planeta (posiciona o rótulo) */
  topExtent: number;
  /** lado do quadrado onde o planeta e seus enfeites são desenhados */
  assembly: number;
  /** inclinação visual do conjunto (graus) */
  tilt?: number;
  parallax: number;
  float: number;
  floatDur: number;
  labelAlign?: 'center' | 'left' | 'right';
  mx: SharedValue<number>;
  my: SharedValue<number>;
  children: ReactNode;
}

const LABEL_W = 230;
const IS_WEB = Platform.OS === 'web';

/** Planeta clicável: flutua, reage ao mouse e revela o nome da seção ao passar o cursor. */
export function PlanetShell(p: PlanetShellProps) {
  const router = useRouter();
  const [active, setActive] = useState(false);
  const h = useSharedValue(IS_WEB ? 0 : 1);
  const bob = useLoop(p.floatDur, { yoyo: true, phase: (p.cx % 7) / 7 });

  useEffect(() => {
    h.value = withTiming(active || !IS_WEB ? 1 : 0, { duration: 240 });
  }, [active, h]);

  const shellStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: p.mx.value * p.parallax },
      { translateY: p.my.value * p.parallax * 0.6 + (bob.value - 0.5) * p.float },
      { scale: 1 + h.value * 0.06 },
    ],
  }));

  const labelStyle = useAnimatedStyle(() => ({
    opacity: IS_WEB ? h.value : 0.9,
    transform: [{ translateY: (1 - h.value) * 8 }],
  }));

  const align = p.labelAlign ?? 'center';
  const labelBox =
    align === 'center'
      ? { left: p.hitW / 2 - LABEL_W / 2, alignItems: 'center' as const }
      : align === 'left'
        ? { left: 0, alignItems: 'flex-start' as const }
        : { left: p.hitW - LABEL_W, alignItems: 'flex-end' as const };
  const stemShift = align === 'center' ? null : align === 'left' ? { marginLeft: 22 } : { marginRight: 22 };

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: p.cx - p.hitW / 2,
          top: p.cy - p.hitH / 2,
          width: p.hitW,
          height: p.hitH,
          zIndex: active ? 30 : 5,
        },
        shellStyle,
      ]}>
      {/* conjunto visual (planeta, anéis, luas); não captura o mouse */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: (p.hitW - p.assembly) / 2,
          top: (p.hitH - p.assembly) / 2,
          width: p.assembly,
          height: p.assembly,
          transform: p.tilt ? [{ rotate: `${p.tilt}deg` }] : undefined,
        }}>
        {p.children}
      </View>

      {/* rótulo elegante */}
      <Animated.View
        pointerEvents="none"
        style={[styles.labelWrap, labelBox, { width: LABEL_W, bottom: p.hitH / 2 + p.topExtent + 12 }, labelStyle]}>
        <View style={[styles.pill, { borderColor: withAlpha(p.accent, 0.4) }]}>
          <Text style={styles.title}>{p.label}</Text>
          <Text style={styles.subtitle}>{p.subtitle}</Text>
        </View>
        <View style={[styles.stem, { backgroundColor: withAlpha(p.accent, 0.7) }, stemShift]} />
        <View style={[styles.dot, { backgroundColor: p.accent }, stemShift]} />
      </Animated.View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${p.label}: ${p.subtitle}`}
        onPress={() => router.push(p.route)}
        onHoverIn={() => setActive(true)}
        onHoverOut={() => setActive(false)}
        onFocus={() => setActive(true)}
        onBlur={() => setActive(false)}
        style={[StyleSheet.absoluteFill, { borderRadius: Math.min(p.hitW, p.hitH) / 2 }, webCursor]}
      />
    </Animated.View>
  );
}

const webCursor = IS_WEB ? ({ cursor: 'pointer' } as object) : null;

const styles = StyleSheet.create({
  labelWrap: { position: 'absolute' },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(6, 11, 19, 0.74)',
    boxShadow: '0 10px 34px rgba(0,0,0,0.55)',
    ...(IS_WEB ? ({ backdropFilter: 'blur(10px)' } as object) : null),
  },
  title: {
    color: palette.foreground,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2.6,
    textTransform: 'uppercase',
  },
  subtitle: { marginTop: 3, color: palette.mutedForeground, fontSize: 11, letterSpacing: 0.3 },
  stem: { width: 1, height: 12 },
  dot: { width: 5, height: 5, borderRadius: 5 },
});
