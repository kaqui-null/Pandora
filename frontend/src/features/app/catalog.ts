import type { Obra } from '../home/data';
import { duracaoMinutos, type Categoria } from '../home/backlog';

export interface CatalogObra extends Obra {
  ano: number;
  generos: string[];
  autor: string;
  sinopse: string;
  tema?: string;
}

const eps = (n: number, min: number) => Array.from({ length: n }, () => min);

export const CATALOGO_INICIAL: CatalogObra[] = [
  { id: 'witcher-livro', titulo: 'O Último Desejo', categoria: 'livro', palavras: 96000, nota: 4.5, ano: 1993, generos: ['Fantasia'], autor: 'Andrzej Sapkowski', sinopse: 'Contos que apresentam Geralt de Rívia, o bruxo caçador de monstros, e as escolhas difíceis entre o mal menor e o mal maior.' },
  { id: 'witcher-3', titulo: 'The Witcher 3: Wild Hunt', categoria: 'jogo', minutos: 3060, nota: 4.8, ano: 2015, generos: ['RPG', 'Fantasia', 'Aventura'], autor: 'CD Projekt RED', sinopse: 'Em mundo aberto, Geralt procura a filha adotiva Ciri enquanto a Caçada Selvagem ameaça o continente.' },
  { id: 'witcher-serie', titulo: 'The Witcher', categoria: 'serie', episodios: eps(8, 60), nota: 3.9, ano: 2019, generos: ['Fantasia', 'Ação'], autor: 'Lauren Schmidt Hissrich', sinopse: 'A série acompanha Geralt, Yennefer e Ciri em linhas do tempo que se cruzam até o destino unir os três.' },
  { id: 'witcher-ost', titulo: 'The Witcher 3 — Trilha Sonora', categoria: 'musica', minutos: 68, nota: 4.7, ano: 2015, generos: ['Trilha sonora'], autor: 'Marcin Przybyłowicz', sinopse: 'Música de inspiração folk eslava que dá identidade às estradas, tavernas e batalhas do jogo.' },
  { id: 'duna-livro', titulo: 'Duna', categoria: 'livro', palavras: 188000, nota: 4.6, ano: 1965, generos: ['Ficção científica'], autor: 'Frank Herbert', tema: 'espaço', sinopse: 'No deserto de Arrakis, o jovem Paul Atreides se vê no centro da disputa pela especiaria mais valiosa do universo.' },
  { id: 'duna-filme', titulo: 'Duna: Parte Dois', categoria: 'filme', minutos: 166, nota: 4.4, ano: 2024, generos: ['Ficção científica', 'Aventura'], autor: 'Denis Villeneuve', tema: 'espaço', sinopse: 'Paul se une aos Fremen para vingar a família, enquanto o poder e a profecia pesam sobre suas decisões.' },
  { id: 'duna-ost', titulo: 'Dune: Part Two (Soundtrack)', categoria: 'musica', minutos: 92, nota: 4.5, ano: 2024, generos: ['Trilha sonora'], autor: 'Hans Zimmer', tema: 'espaço', sinopse: 'Texturas graves, vozes e percussão que transformam o deserto em personagem.' },
  { id: 'lol', titulo: 'League of Legends', categoria: 'jogo', minutos: 35, nota: 3.6, ano: 2009, generos: ['Ação', 'Estratégia'], autor: 'Riot Games', sinopse: 'Partidas rápidas entre dois times de campeões. Ideal para sessões curtas.' },
  { id: 'arcane', titulo: 'Arcane', categoria: 'serie', episodios: [41, 40, 43, 39, 42, 40, 41, 40, 44], nota: 4.8, ano: 2021, generos: ['Animação', 'Fantasia', 'Ação'], autor: 'Fortiche / Riot Games', sinopse: 'Duas irmãs em lados opostos de uma guerra entre a rica Piltover e a subterrânea Zaun.' },
  { id: 'arcane-ost', titulo: 'Arcane: League of Legends (Trilha)', categoria: 'musica', minutos: 54, nota: 4.5, ano: 2021, generos: ['Trilha sonora'], autor: 'Vários artistas', sinopse: 'Coletânea que mistura rock, eletrônica e orquestra para embalar a série.' },
  { id: 'lotr-livro', titulo: 'A Sociedade do Anel (livro)', categoria: 'livro', palavras: 187000, nota: 4.7, ano: 1954, generos: ['Fantasia'], autor: 'J.R.R. Tolkien', sinopse: 'Frodo recebe o Um Anel e parte com a Sociedade numa jornada para destruí-lo.' },
  { id: 'senhor-aneis', titulo: 'O Senhor dos Anéis: A Sociedade do Anel', categoria: 'filme', minutos: 178, nota: 4.7, ano: 2001, generos: ['Fantasia', 'Aventura'], autor: 'Peter Jackson', sinopse: 'A adaptação cinematográfica da jornada de Frodo pela Terra-média.' },
  { id: 'lotr-ost', titulo: 'O Senhor dos Anéis (Trilha)', categoria: 'musica', minutos: 70, nota: 4.8, ano: 2001, generos: ['Trilha sonora'], autor: 'Howard Shore', sinopse: 'Temas marcantes do Condado, de Rivendell e das Minas de Moria.' },
  { id: 'blade-runner-livro', titulo: 'Androides Sonham com Ovelhas Elétricas?', categoria: 'livro', palavras: 70000, nota: 4.2, ano: 1968, generos: ['Ficção científica', 'Cyberpunk'], autor: 'Philip K. Dick', sinopse: 'Um caçador de androides questiona o que torna alguém humano num mundo pós-apocalíptico.' },
  { id: 'blade-runner', titulo: 'Blade Runner', categoria: 'filme', minutos: 117, nota: 4.5, ano: 1982, generos: ['Ficção científica', 'Cyberpunk'], autor: 'Ridley Scott', sinopse: 'Em uma Los Angeles chuvosa e neon, Deckard persegue réplicas fugitivas.' },
  { id: 'blade-runner-2049', titulo: 'Blade Runner 2049', categoria: 'filme', minutos: 164, nota: 4.3, ano: 2017, generos: ['Ficção científica', 'Cyberpunk'], autor: 'Denis Villeneuve', sinopse: 'Décadas depois, o agente K descobre um segredo capaz de abalar a sociedade.' },
  { id: 'cyberpunk-2077', titulo: 'Cyberpunk 2077', categoria: 'jogo', minutos: 3600, nota: 4.0, ano: 2020, generos: ['RPG', 'Cyberpunk', 'Ação'], autor: 'CD Projekt RED', sinopse: 'V busca um implante que promete imortalidade em Night City.' },
  { id: 'edgerunners', titulo: 'Cyberpunk: Edgerunners', categoria: 'serie', episodios: eps(10, 25), nota: 4.7, ano: 2022, generos: ['Animação', 'Cyberpunk', 'Ação'], autor: 'Studio Trigger', sinopse: 'Um jovem de Night City entra para uma equipe de mercenários e paga o preço.' },
  { id: 'cosmos', titulo: 'Cosmos: Uma Odisseia do Espaço-Tempo', categoria: 'serie', episodios: eps(13, 44), nota: 4.6, ano: 2014, generos: ['Documentário', 'Ciência'], autor: 'Neil deGrasse Tyson', tema: 'espaço', sinopse: 'Uma viagem pela história do universo e da descoberta científica.' },
  { id: 'interestelar', titulo: 'Interestelar', categoria: 'filme', minutos: 169, nota: 4.6, ano: 2014, generos: ['Ficção científica', 'Drama'], autor: 'Christopher Nolan', tema: 'espaço', sinopse: 'Exploradores atravessam um buraco de minhoca em busca de um novo lar para a humanidade.' },
  { id: 'interestelar-ost', titulo: 'Interstellar (Trilha)', categoria: 'musica', minutos: 72, nota: 4.8, ano: 2014, generos: ['Trilha sonora'], autor: 'Hans Zimmer', tema: 'espaço', sinopse: 'Órgão, cordas e silêncio para a vastidão do espaço.' },
  { id: 'in-rainbows', titulo: 'In Rainbows', categoria: 'musica', minutos: 42, nota: 4.7, ano: 2007, generos: ['Rock'], autor: 'Radiohead', sinopse: 'Álbum intimista que combina guitarras delicadas e eletrônica.' },
  { id: 'kind-of-blue', titulo: 'Kind of Blue', categoria: 'musica', minutos: 46, nota: 4.9, ano: 1959, generos: ['Jazz'], autor: 'Miles Davis', sinopse: 'Um marco do jazz modal, gravado quase todo em primeira tomada.' },
  { id: 'stardew', titulo: 'Stardew Valley', categoria: 'jogo', minutos: 3000, nota: 4.6, ano: 2016, generos: ['Simulação', 'Casual'], autor: 'ConcernedApe', sinopse: 'Herde uma fazenda, cultive, pesque e conheça os moradores da vila.' },
  { id: 'hollow-knight', titulo: 'Hollow Knight', categoria: 'jogo', minutos: 2400, nota: 4.7, ano: 2017, generos: ['Aventura', 'Metroidvania'], autor: 'Team Cherry', sinopse: 'Explore o reino subterrâneo de Hallownest como um pequeno cavaleiro.' },
  { id: 'florence', titulo: 'Florence', categoria: 'jogo', minutos: 40, nota: 4.4, ano: 2018, generos: ['Aventura', 'Casual'], autor: 'Mountains', sinopse: 'Uma história de amor interativa, contada em pequenos quebra-cabeças.' },
  { id: 'journey', titulo: 'Journey', categoria: 'jogo', minutos: 120, nota: 4.5, ano: 2012, generos: ['Aventura', 'Casual'], autor: 'thatgamecompany', sinopse: 'Uma travessia silenciosa pelo deserto rumo a uma montanha distante.' },
];

/* ───────── Universos & Conexões ───────── */
export interface UniverseNode {
  obraId: string;
  relacao: string;
  pai?: string;
}
export interface Universe {
  id: string;
  nome: string;
  descricao: string;
  cor: string;
  nos: UniverseNode[];
}

export const UNIVERSOS: Universe[] = [
  { id: 'witcher', nome: 'The Witcher', cor: '#F5AE4B', descricao: 'Da literatura polonesa aos jogos e à TV: o mundo de Geralt de Rívia.', nos: [
    { obraId: 'witcher-livro', relacao: 'Obra original' },
    { obraId: 'witcher-3', relacao: 'Adaptação em jogo', pai: 'witcher-livro' },
    { obraId: 'witcher-serie', relacao: 'Adaptação em série', pai: 'witcher-livro' },
    { obraId: 'witcher-ost', relacao: 'Trilha oficial', pai: 'witcher-3' },
  ] },
  { id: 'duna', nome: 'Duna', cor: '#E2AE6E', descricao: 'A saga de Arrakis, do clássico da ficção científica ao cinema.', nos: [
    { obraId: 'duna-livro', relacao: 'Obra original' },
    { obraId: 'duna-filme', relacao: 'Adaptação em filme', pai: 'duna-livro' },
    { obraId: 'duna-ost', relacao: 'Trilha oficial', pai: 'duna-filme' },
  ] },
  { id: 'arcane', nome: 'Arcane', cor: '#49B8B8', descricao: 'De um jogo competitivo a uma das séries animadas mais elogiadas.', nos: [
    { obraId: 'lol', relacao: 'Jogo de origem' },
    { obraId: 'arcane', relacao: 'Série derivada', pai: 'lol' },
    { obraId: 'arcane-ost', relacao: 'Trilha oficial', pai: 'arcane' },
  ] },
  { id: 'terra-media', nome: 'Terra-média', cor: '#65C86B', descricao: 'A fantasia de Tolkien em livros, cinema e música.', nos: [
    { obraId: 'lotr-livro', relacao: 'Obra original' },
    { obraId: 'senhor-aneis', relacao: 'Adaptação em filme', pai: 'lotr-livro' },
    { obraId: 'lotr-ost', relacao: 'Trilha oficial', pai: 'senhor-aneis' },
  ] },
  { id: 'blade-runner', nome: 'Blade Runner', cor: '#E97AB2', descricao: 'Replicantes, neon e a pergunta sobre o que é humano.', nos: [
    { obraId: 'blade-runner-livro', relacao: 'Obra original' },
    { obraId: 'blade-runner', relacao: 'Adaptação em filme', pai: 'blade-runner-livro' },
    { obraId: 'blade-runner-2049', relacao: 'Continuação', pai: 'blade-runner' },
  ] },
  { id: 'cyberpunk', nome: 'Cyberpunk', cor: '#F66D67', descricao: 'Night City em jogo e animação.', nos: [
    { obraId: 'cyberpunk-2077', relacao: 'Jogo de origem' },
    { obraId: 'edgerunners', relacao: 'Série derivada', pai: 'cyberpunk-2077' },
  ] },
];

export const universoDaObra = (obraId: string) =>
  UNIVERSOS.find((u) => u.nos.some((n) => n.obraId === obraId));

export const GENEROS = [
  'Ação', 'Animação', 'Aventura', 'Casual', 'Ciência', 'Cyberpunk', 'Documentário', 'Drama', 'Estratégia',
  'Fantasia', 'Ficção científica', 'Jazz', 'Metroidvania', 'Rock', 'RPG', 'Simulação', 'Trilha sonora',
];

export const CATEGORIA_LABEL: Record<Categoria, string> = {
  filme: 'Filme',
  serie: 'Série',
  jogo: 'Jogo',
  livro: 'Livro',
  musica: 'Música',
};
export const CATEGORIAS: Categoria[] = ['filme', 'serie', 'jogo', 'livro', 'musica'];

export const verboConcluir = (c: Categoria) =>
  ({ filme: 'Assisti', serie: 'Assisti', jogo: 'Joguei', livro: 'Li', musica: 'Ouvi' })[c];

/** Parte consumível usada na sugestão por tempo livre (RN09): um episódio, ou a obra inteira. */
export function parteConsumivel(o: CatalogObra): { minutos: number; rotulo: string } {
  if (o.categoria === 'serie' && o.episodios?.length) {
    const total = duracaoMinutos(o);
    const media = Math.round(total / o.episodios.length);
    return { minutos: media, rotulo: `1 episódio (~${media} min)` };
  }
  return { minutos: duracaoMinutos(o), rotulo: 'obra inteira' };
}

export const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
