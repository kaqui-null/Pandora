export type Categoria = 'filme' | 'serie' | 'jogo' | 'livro' | 'musica';

export interface DurationSource {
  categoria: Categoria;
  minutos?: number; // filme, jogo (campanha principal), música
  episodios?: number[]; // série: minutos por episódio
  palavras?: number; // livro
}

/** RN07: série = soma dos episódios; livro = palavras / 200 por minuto. */
export function duracaoMinutos(o: DurationSource): number {
  if (o.categoria === 'serie') return (o.episodios ?? []).reduce((a, b) => a + b, 0);
  if (o.categoria === 'livro') return Math.ceil((o.palavras ?? 0) / 200);
  return o.minutos ?? 0;
}

/** RN04: nota entre 0,0 e 5,0 com uma casa decimal (exibida com vírgula). */
export function formatNota(n: number): string {
  return n.toFixed(1).replace('.', ',');
}

export function formatDuracao(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h ${m}min` : `${h}h`;
}
