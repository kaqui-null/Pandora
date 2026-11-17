import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { HOME_ROUTES } from '../routes';
import { useLoop, useMouseParallax } from '../motion';
import { Asteroids } from './Asteroids';
import { Nebula } from './Nebula';
import { PlanetShell } from './Planet';
import { PlanetBody, evenBands, type Band } from './PlanetBody';
import { RingHalf } from './SaturnRings';
import { Satellite } from './Satellite';
import { Starfield } from './Starfield';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const SATURN_BANDS: Band[] = [
  { y: 0, h: 0.12, color: '#8E5A2E' },
  { y: 0.12, h: 0.1, color: '#C98B4A' },
  { y: 0.22, h: 0.13, color: '#E2AE6E' },
  { y: 0.35, h: 0.08, color: '#B97A3C' },
  { y: 0.43, h: 0.14, color: '#EBC48A' },
  { y: 0.57, h: 0.1, color: '#C28444' },
  { y: 0.67, h: 0.12, color: '#D9A262' },
  { y: 0.79, h: 0.1, color: '#A96A34' },
  { y: 0.89, h: 0.11, color: '#7A4A25' },
];
const TEAL_BANDS = evenBands(['#1F6F78', '#2E8E93', '#49B8B8', '#7FD6D3', '#3FA6A6', '#2A7F86', '#1B5F68']);
const ROSE_BANDS = evenBands(['#6F2A4D', '#A8466F', '#E97AB2', '#C65A8E', '#F0A0C6', '#B24F82', '#7E3358']);
const MOON_CRATERS = [
  { x: 0.34, y: 0.3, r: 0.12 },
  { x: 0.66, y: 0.5, r: 0.09 },
  { x: 0.42, y: 0.68, r: 0.15 },
  { x: 0.72, y: 0.24, r: 0.06 },
  { x: 0.22, y: 0.56, r: 0.05 },
  { x: 0.58, y: 0.82, r: 0.07 },
];

interface Props {
  w: number;
  h: number;
  compact: boolean;
}

/** Cena interativa: nebulosas, estrelas, asteroides e quatro planetas que levam às seções. */
export function Universe({ w, h, compact }: Props) {
  const { mx, my } = useMouseParallax();
  const orbit = useLoop(60000); // anéis do Saturno (ciclo de 60s, voltas inteiras)

  const appear = useSharedValue(0);
  useEffect(() => {
    appear.value = withTiming(1, { duration: 1400, easing: Easing.out(Easing.quad) });
  }, [appear]);
  const appearStyle = useAnimatedStyle(() => ({ opacity: appear.value }));

  const s = compact ? clamp(w / 430, 0.75, 1.25) : clamp(w / 1280, 0.62, 1.15);

  const L = useMemo(() => {
    if (compact) {
      return {
        saturn: { x: 0.62, y: 0.8, R: 52 * s },
        backlog: { x: 0.17, y: 0.63, d: 44 * s },
        universos: { x: 0.25, y: 0.9, d: 84 * s },
        resenhas: { x: 0.9, y: 0.6, d: 46 * s },
      };
    }
    return {
      saturn: { x: 0.74, y: 0.47, R: 135 * s },
      backlog: { x: 0.5, y: 0.27, d: 64 * s },
      universos: { x: 0.575, y: 0.76, d: 190 * s },
      resenhas: { x: 0.92, y: 0.8, d: 78 * s },
    };
  }, [compact, s]);

  const sat = L.saturn;
  const satA = sat.R * 4.9;

  return (
    <Animated.View pointerEvents="box-none" style={[StyleSheet.absoluteFill, appearStyle]}>
      <Nebula scale={s} />
      <Starfield w={w} h={h} mx={mx} my={my} />
      <Asteroids w={w} h={h} layer="back" />

      {/* Saturno: Catálogo */}
      <PlanetShell
        label="Catálogo"
        subtitle="Explore filmes, séries, jogos, livros e músicas"
        accent="#F5AE4B"
        route={HOME_ROUTES.catalogo}
        cx={sat.x * w}
        cy={sat.y * h}
        hitW={sat.R * 4.4}
        hitH={sat.R * 2.3}
        topExtent={sat.R}
        assembly={satA}
        tilt={-16}
        parallax={10}
        float={8}
        floatDur={9000}
        labelAlign={compact ? 'right' : 'center'}
        mx={mx}
        my={my}>
        <RingHalf half="back" A={satA} R={sat.R} s={s} orbit={orbit} />
        <View style={{ position: 'absolute', left: satA / 2 - sat.R, top: satA / 2 - sat.R }}>
          <PlanetBody size={sat.R * 2} base="#C58A4B" glow="rgba(245,174,75,0.35)" bands={SATURN_BANDS} blotch="rgba(250,228,186,0.30)" />
        </View>
        <RingHalf half="front" A={satA} R={sat.R} s={s} orbit={orbit} />
      </PlanetShell>

      {/* Planeta turquesa: Para Depois (backlog) */}
      <PlanetShell
        label="Para Depois"
        subtitle="Seu backlog, do tamanho do seu tempo livre"
        accent="#49B8B8"
        route={HOME_ROUTES.backlog}
        cx={L.backlog.x * w}
        cy={L.backlog.y * h}
        hitW={L.backlog.d * 1.2}
        hitH={L.backlog.d * 1.2}
        topExtent={L.backlog.d / 2}
        assembly={L.backlog.d * 2.6}
        parallax={18}
        float={9}
        floatDur={7200}
        labelAlign={compact ? 'left' : 'center'}
        mx={mx}
        my={my}>
        <View style={{ position: 'absolute', left: (L.backlog.d * 2.6) / 2 - L.backlog.d / 2, top: (L.backlog.d * 2.6) / 2 - L.backlog.d / 2 }}>
          <PlanetBody size={L.backlog.d} base="#2E8E93" glow="rgba(73,184,184,0.4)" bands={TEAL_BANDS} blotch="rgba(210,255,250,0.26)" />
        </View>
        <Satellite A={L.backlog.d * 2.6} orbitR={L.backlog.d * 0.95} size={Math.max(4, L.backlog.d * 0.11)} color="#CFF7F2" dur={14000} />
      </PlanetShell>

      {/* Lua rochosa: Universos & Conexões */}
      <PlanetShell
        label="Universos & Conexões"
        subtitle="Da página ao jogo, da série à trilha sonora"
        accent="#C9A27A"
        route={HOME_ROUTES.universos}
        cx={L.universos.x * w}
        cy={L.universos.y * h}
        hitW={L.universos.d * 1.05}
        hitH={L.universos.d * 1.05}
        topExtent={L.universos.d / 2}
        assembly={L.universos.d * 1.3}
        parallax={14}
        float={6}
        floatDur={11000}
        mx={mx}
        my={my}>
        <View style={{ position: 'absolute', left: (L.universos.d * 1.3) / 2 - L.universos.d / 2, top: (L.universos.d * 1.3) / 2 - L.universos.d / 2 }}>
          <PlanetBody size={L.universos.d} base="#4A423D" glow="rgba(201,162,122,0.16)" craters={MOON_CRATERS} />
        </View>
      </PlanetShell>

      {/* Planeta rosa: Resenhas */}
      <PlanetShell
        label="Comunidade"
        subtitle="Feed, resenhas e conversas sobre o que você ama"
        accent="#E97AB2"
        route={HOME_ROUTES.comunidade}
        cx={L.resenhas.x * w}
        cy={L.resenhas.y * h}
        hitW={L.resenhas.d * 1.2}
        hitH={L.resenhas.d * 1.2}
        topExtent={L.resenhas.d / 2}
        assembly={L.resenhas.d * 2.4}
        parallax={22}
        float={10}
        floatDur={8200}
        labelAlign={compact ? 'right' : 'center'}
        mx={mx}
        my={my}>
        <View style={{ position: 'absolute', left: (L.resenhas.d * 2.4) / 2 - L.resenhas.d / 2, top: (L.resenhas.d * 2.4) / 2 - L.resenhas.d / 2 }}>
          <PlanetBody size={L.resenhas.d} base="#A8466F" glow="rgba(233,122,178,0.38)" bands={ROSE_BANDS} blotch="rgba(255,225,240,0.26)" />
        </View>
        <Satellite A={L.resenhas.d * 2.4} orbitR={L.resenhas.d * 0.9} size={Math.max(4, L.resenhas.d * 0.1)} color="#FFE1EE" dur={11000} phase={0.4} />
      </PlanetShell>

      <Asteroids w={w} h={h} layer="front" />
    </Animated.View>
  );
}

/** A cena só existe no cliente (evita divergência entre servidor e navegador). */
export function ClientUniverse(props: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? <Universe {...props} /> : null;
}
