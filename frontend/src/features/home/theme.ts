import type { Categoria } from './backlog';

/** Paleta do protótipo Lovable (tokens oklch convertidos para hex). */
export const palette = {
  background: '#050911',
  card: '#0C141F',
  foreground: '#F1EEE7',
  mutedForeground: '#95A0AB',
  primary: '#F5AE4B',
  primaryForeground: '#080E16',
  secondary: '#182230',
  accent: '#49B8B8',
  border: '#1F2A38',
} as const;

export const categoriaInfo: Record<
  Categoria,
  { label: string; glyph: string; color: string }
> = {
  filme: { label: 'Filme', glyph: '▶', color: '#F66D67' },
  serie: { label: 'Série', glyph: '▤', color: '#49B8B8' },
  jogo: { label: 'Jogo', glyph: '◆', color: '#65C86B' },
  livro: { label: 'Livro', glyph: '❖', color: '#F5AE4B' },
  musica: { label: 'Música', glyph: '♪', color: '#E97AB2' },
};

/** Cor com transparência (ex.: fundo translúcido dos badges de categoria). */
export const withAlpha = (hex: string, alpha: number) =>
  `${hex}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;
