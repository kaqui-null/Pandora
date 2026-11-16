import type { DurationSource } from './backlog';

/**
 * Dados de exemplo do protótipo. Substituir por chamadas ao backend
 * (obras mais bem avaliadas e feed de atividades) quando a API estiver pronta.
 */
export interface Obra extends DurationSource {
  id: string;
  titulo: string;
  nota: number;
}

export const obras: Obra[] = [
  { id: 'witcher-livro', titulo: 'O Último Desejo', categoria: 'livro', palavras: 96000, nota: 4.5 },
  { id: 'witcher-3', titulo: 'The Witcher 3: Wild Hunt', categoria: 'jogo', minutos: 3060, nota: 4.8 },
  { id: 'witcher-serie', titulo: 'The Witcher', categoria: 'serie', episodios: [61, 59, 63, 60, 58, 62, 56, 60], nota: 3.9 },
  { id: 'witcher-ost', titulo: 'The Witcher 3 — Trilha Sonora', categoria: 'musica', minutos: 68, nota: 4.7 },
  { id: 'duna-livro', titulo: 'Duna', categoria: 'livro', palavras: 188000, nota: 4.6 },
  { id: 'duna-filme', titulo: 'Duna: Parte Dois', categoria: 'filme', minutos: 166, nota: 4.4 },
  { id: 'duna-ost', titulo: 'Dune: Part Two (Soundtrack)', categoria: 'musica', minutos: 92, nota: 4.5 },
  { id: 'arcane', titulo: 'Arcane', categoria: 'serie', episodios: [41, 40, 43, 39, 42, 40, 41, 40, 44], nota: 4.8 },
  { id: 'lol', titulo: 'League of Legends', categoria: 'jogo', minutos: 35, nota: 3.6 },
  { id: 'senhor-aneis', titulo: 'A Sociedade do Anel', categoria: 'filme', minutos: 178, nota: 4.7 },
  { id: 'stardew', titulo: 'Stardew Valley', categoria: 'jogo', minutos: 25, nota: 4.6 },
  { id: 'in-rainbows', titulo: 'In Rainbows', categoria: 'musica', minutos: 42, nota: 4.7 },
];

export const getObra = (id: string) => obras.find((o) => o.id === id);

export interface Atividade {
  usuario: string;
  acao: string;
  obra: string;
  nota?: number;
  quando: string;
}

export const feed: Atividade[] = [
  { usuario: 'emanuel', acao: 'avaliou', obra: 'arcane', nota: 5.0, quando: 'há 2h' },
  { usuario: 'pedro.m', acao: 'concluiu', obra: 'duna-livro', quando: 'há 5h' },
  { usuario: 'alter', acao: 'adicionou ao Para Depois', obra: 'witcher-serie', quando: 'ontem' },
  { usuario: 'rodrigo', acao: 'avaliou', obra: 'in-rainbows', nota: 4.7, quando: 'ontem' },
];

export const pilares = [
  { glyph: '◔', titulo: 'Cross-Media Backlog', descricao: 'Veja a carga horária total e receba sugestões para o tempo livre que você tem hoje.', rota: 'backlog' },
  { glyph: '◎', titulo: 'Universos & Conexões', descricao: 'Navegue de um livro para o jogo, a série e a trilha sonora da mesma franquia.', rota: 'universos' },
  { glyph: '❝', titulo: 'Resenhas e discussões', descricao: 'Notas de 0,0 a 5,0, resenhas e comentários com respostas em vários níveis.', rota: 'catalogo' },
] as const;
