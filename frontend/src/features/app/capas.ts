import { useEffect, useState } from 'react';
import { apiRequest } from './api';

type MidiaApi = { idMidia: number; titulo: string; tipoMidia: string; capaUrl?: string | null };

// o omdb cadastra em ingles, entao essas obras tem outro titulo no banco
const TITULO_NO_BANCO: Record<string, string> = {
  'duna-filme': 'Dune: Part Two',
  'senhor-aneis': 'The Lord of the Rings: The Fellowship of the Ring',
  'blade-runner': 'Blade Runner',
  'blade-runner-2049': 'Blade Runner 2049',
  interestelar: 'Interstellar',
  'witcher-serie': 'The Witcher',
  arcane: 'Arcane',
  edgerunners: 'Cyberpunk: Edgerunners',
  cosmos: 'Cosmos: A Spacetime Odyssey',
};

// tira acento e maiuscula pra comparar titulo sem erro
const norm = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// cache no modulo: busca a lista uma vez so e avisa quem estiver esperando
let capasPorTitulo: Map<string, string> | null = null;
let carregando = false;
const ouvintes = new Set<() => void>();

function carregar(tentativa = 0) {
  if (capasPorTitulo || (carregando && tentativa === 0)) return;
  carregando = true;
  apiRequest<MidiaApi[]>('/api/midia')
    .then((lista) => {
      capasPorTitulo = new Map(lista.filter((m) => m.capaUrl).map((m) => [norm(m.titulo), m.capaUrl as string]));
      carregando = false;
      ouvintes.forEach((f) => f());
    })
    .catch((e) => {
      console.warn('[capas] falha ao buscar /api/midia:', e?.message ?? e);
      // back reiniciando ou fora do ar: tenta de novo com espera crescente
      if (tentativa < 4) setTimeout(() => carregar(tentativa + 1), 1500 * (tentativa + 1));
      else carregando = false;
    });
}

// devolve a url da capa da obra, ou undefined enquanto carrega / se nao tiver
export function useCapa(obra: { id: string; titulo: string }) {
  const [, atualiza] = useState(0);
  useEffect(() => {
    const f = () => atualiza((n) => n + 1);
    ouvintes.add(f);
    carregar();
    return () => {
      ouvintes.delete(f);
    };
  }, []);
  return capasPorTitulo?.get(norm(TITULO_NO_BANCO[obra.id] ?? obra.titulo));
}
