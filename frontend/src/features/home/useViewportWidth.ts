import { useEffect, useState } from 'react';
import { useWindowDimensions } from 'react-native';

/**
 * Largura da janela segura para SSR: no servidor e na primeira renderização do
 * cliente usa um valor fixo (evita erro de hidratação) e só depois da montagem
 * passa a usar a largura real.
 */
export function useViewportWidth(fallback = 1280) {
  const { width } = useWindowDimensions();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? width : fallback;
}
