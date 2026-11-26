import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import {
  Easing,
  ReduceMotion,
  cancelAnimation,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

interface MotionContextValue {
  /** Movimento ambiente ligado (estrelas, anéis, asteroides...). */
  motion: boolean;
  /** O sistema operacional pediu "reduzir movimento". */
  osReduced: boolean;
  toggle: () => void;
}

const MotionContext = createContext<MotionContextValue>({
  motion: true,
  osReduced: false,
  toggle: () => {},
});

/**
 * Controla o movimento decorativo do universo. Começa ligado; se o sistema
 * operacional estiver com "reduzir movimento", começa pausado e a pessoa pode
 * ativar manualmente pelo botão (o app nunca força o movimento).
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const [motion, setMotion] = useState(true);
  const [osReduced, setOsReduced] = useState(false);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        if (alive && reduced) {
          setOsReduced(true);
          setMotion(false);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const toggle = useCallback(() => setMotion((m) => !m), []);
  const value = useMemo(() => ({ motion, osReduced, toggle }), [motion, osReduced, toggle]);

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export const useMotion = () => useContext(MotionContext);

/**
 * Laço de animação que pausa/retoma junto com o movimento global.
 * - Padrão (linear): o valor cresce continuamente a partir de `phase`
 *   (use `value % 1` para obter 0..1 periódico).
 * - `yoyo`: vai e volta entre 0 e 1.
 * O `reduceMotion: Never` é necessário porque o Reanimated, por padrão, pula
 * as animações quando o sistema pede menos movimento; quem decide aqui é o
 * botão de movimento.
 */
export function useLoop(duration: number, opts: { phase?: number; yoyo?: boolean } = {}) {
  const { phase = 0, yoyo = false } = opts;
  const { motion } = useMotion();
  const v = useSharedValue(phase);

  useEffect(() => {
    if (!motion) {
      cancelAnimation(v);
      return;
    }
    if (yoyo) {
      if (v.value > 0.98) v.value = 0;
      v.value = withRepeat(
        withTiming(1, { duration, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.Never }),
        -1,
        true,
        undefined,
        ReduceMotion.Never,
      );
    } else {
      v.value = withRepeat(
        withTiming(v.value + 1, { duration, easing: Easing.linear, reduceMotion: ReduceMotion.Never }),
        -1,
        false,
        undefined,
        ReduceMotion.Never,
      );
    }
    return () => cancelAnimation(v);
  }, [motion, duration, yoyo, v]);

  return v;
}

/** Posição do mouse (-1..1) com suavização, para o efeito de paralaxe. */
export function useMouseParallax() {
  const { motion } = useMotion();
  const mx = useSharedValue(0);
  const my = useSharedValue(0);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    if (!motion) {
      mx.value = withSpring(0);
      my.value = withSpring(0);
      return;
    }
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      mx.value = withSpring(nx, { damping: 24, stiffness: 55 });
      my.value = withSpring(ny, { damping: 24, stiffness: 55 });
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [motion, mx, my]);

  return { mx, my };
}
