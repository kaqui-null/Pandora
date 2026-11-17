import type {
  Activity,
  BacklogItem,
  Comment,
  Conversation,
  DiarioEntry,
  Message,
  Report,
  Review,
  User,
} from './types';

const u = (id: string, usuario: string, nome: string, bio: string, color: string, seguidores: number, extra: Partial<User> = {}): User => ({
  id: `u-${id}`,
  usuario,
  nome,
  email: `${usuario.replace('.', '')}@pandora.app`,
  senha: 'pandora123',
  bio,
  role: 'usuario',
  avatarColor: color,
  seguidores,
  ...extra,
});

export const USUARIOS_INICIAIS: User[] = [
  u('demo', 'voce', 'Você (demo)', 'Colecionando universos, uma mídia por vez.', '#F5AE4B', 12, { email: 'demo@pandora.app' }),
  u('admin', 'admin', 'Administrador', 'Moderação e curadoria do catálogo do Pandora.', '#49B8B8', 3, { email: 'admin@pandora.app', senha: 'admin1234', role: 'admin' }),
  u('emanuel', 'emanuel', 'Emanuel Gomes', 'Séries, animações e muita trilha sonora.', '#E97AB2', 48),
  u('pedro', 'pedro.m', 'Pedro Monteiro', 'Leitor de ficção científica, jogador de fim de semana.', '#65C86B', 31),
  u('alter', 'alter', 'Alter Guedes', 'RPGs longos e fantasia clássica.', '#F66D67', 27),
  u('rodrigo', 'rodrigo', 'Rodrigo Campos', 'Cinema, discos de vinil e café.', '#7EA8F5', 22),
  u('marina', 'marina', 'Marina Lopes', 'Documentários e jogos aconchegantes.', '#C9A27A', 64),
  u('caio', 'caio', 'Caio Barreto', 'Metroidvanias, jazz e ficção distópica.', '#B78BF5', 19),
];

export const SEGUINDO_INICIAL: Record<string, string[]> = {
  'u-demo': ['u-emanuel', 'u-pedro'],
  'u-admin': [],
};

export const BACKLOG_INICIAL: Record<string, BacklogItem[]> = {
  'u-demo': [
    { obraId: 'witcher-3', status: 'depois' },
    { obraId: 'arcane', status: 'andamento' },
    { obraId: 'duna-livro', status: 'depois' },
    { obraId: 'duna-filme', status: 'depois' },
    { obraId: 'in-rainbows', status: 'depois' },
    { obraId: 'stardew', status: 'depois' },
    { obraId: 'florence', status: 'depois' },
    { obraId: 'blade-runner-2049', status: 'depois' },
    { obraId: 'witcher-serie', status: 'depois' },
  ],
};

export const DIARIO_INICIAL: Record<string, DiarioEntry[]> = {
  'u-demo': [
    { obraId: 'interestelar', nota: 4.8, em: '2026-01-18' },
    { obraId: 'kind-of-blue', nota: 4.9, em: '2026-02-03' },
    { obraId: 'hollow-knight', nota: 4.6, em: '2026-03-22' },
    { obraId: 'blade-runner', nota: 4.4, em: '2026-04-10' },
    { obraId: 'lotr-livro', nota: 4.7, em: '2026-05-30' },
    { obraId: 'cosmos', nota: 4.5, em: '2026-06-14' },
    { obraId: 'journey', nota: 4.3, em: '2026-09-12' },
    { obraId: 'senhor-aneis', nota: 4.6, em: '2026-10-05' },
    { obraId: 'edgerunners', nota: 4.8, em: '2026-10-28' },
  ],
};

export const REVIEWS_INICIAIS: Review[] = [
  { id: 'rv1', obraId: 'witcher-3', userId: 'u-emanuel', nota: 4.9, texto: 'As missões secundárias parecem histórias completas. Poucos jogos têm esse cuidado com personagens e escolhas.', quando: 'há 2 dias' },
  { id: 'rv2', obraId: 'witcher-3', userId: 'u-pedro', nota: 4.5, texto: 'Mundo lindo e trilha incrível. O sistema de inventário é meio cansativo, mas a história compensa.', quando: 'há 5 dias' },
  { id: 'rv3', obraId: 'witcher-3', userId: 'u-marina', nota: 4.2, texto: 'Quando descobri o final de Ciri fiquei de queixo caído, mas o final dela é revelado cedo demais para quem não jogou os anteriores.', quando: 'há 1 semana' },
  { id: 'rv4', obraId: 'arcane', userId: 'u-alter', nota: 5.0, texto: 'Animação, roteiro e música no mesmo nível altíssimo. Vale ver com calma, um episódio por noite.', quando: 'há 3 dias' },
  { id: 'rv5', obraId: 'arcane', userId: 'u-rodrigo', nota: 4.8, texto: 'Uma das melhores adaptações de jogo que já vi, e dá para assistir sem conhecer o jogo.', quando: 'há 1 semana' },
  { id: 'rv6', obraId: 'duna-filme', userId: 'u-caio', nota: 4.3, texto: 'Visual impecável. Senti falta de mais tempo com as intrigas políticas do livro.', quando: 'há 2 semanas' },
  { id: 'rv7', obraId: 'interestelar', userId: 'u-demo', nota: 4.8, texto: 'A trilha de Zimmer deixa tudo maior. A cena da fazenda me pegou de surpresa.', quando: 'há 10 meses' },
  { id: 'rv8', obraId: 'kind-of-blue', userId: 'u-demo', nota: 4.9, texto: 'Disco para ouvir de olhos fechados.', quando: 'há 9 meses' },
];

export const COMENTARIOS_INICIAIS: Comment[] = [
  { id: 'c1', obraId: 'witcher-3', parentId: null, userId: 'u-emanuel', texto: 'Alguém já fez a missão do Barão Sanguinário? Até hoje é a melhor do jogo.', quando: 'há 3 dias', curtidas: ['u-pedro', 'u-alter', 'u-marina'] },
  { id: 'c2', obraId: 'witcher-3', parentId: 'c1', userId: 'u-pedro', texto: 'Fiz duas vezes só para ver os dois finais!', quando: 'há 3 dias', curtidas: ['u-emanuel'] },
  { id: 'c3', obraId: 'witcher-3', parentId: 'c2', userId: 'u-alter', texto: 'O segundo final me quebrou. Recomendo salvar antes da última escolha.', quando: 'há 2 dias', curtidas: [] },
  { id: 'c4', obraId: 'witcher-3', parentId: null, userId: 'u-marina', texto: 'Vale começar pelos livros ou pelo jogo direto?', quando: 'há 1 dia', curtidas: ['u-caio'] },
  { id: 'c5', obraId: 'witcher-3', parentId: 'c4', userId: 'u-caio', texto: 'Quem não leu os livros é burro de jogar assim, perde metade da graça.', quando: 'há 1 dia', curtidas: [] },
  { id: 'c6', obraId: 'witcher-3', parentId: 'c4', userId: 'u-emanuel', texto: 'Dá para ir direto no jogo, mas "O Último Desejo" é curto e ajuda muito.', quando: 'há 20 h', curtidas: ['u-marina', 'u-pedro'] },
  { id: 'c7', obraId: 'arcane', parentId: null, userId: 'u-rodrigo', texto: 'A cena do final do ato 2 foi a melhor coisa que vi este ano.', quando: 'há 4 dias', curtidas: ['u-alter'] },
];

export const DENUNCIAS_INICIAIS: Report[] = [
  { id: 'rp1', alvo: 'comment', alvoId: 'c5', obraId: 'witcher-3', denuncianteId: 'u-marina', motivo: 'Ofensivo ou assédio', detalhe: 'Chamou outro usuário de burro.', status: 'pendente', quando: 'há 20 h' },
  { id: 'rp2', alvo: 'review', alvoId: 'rv3', obraId: 'witcher-3', denuncianteId: 'u-pedro', motivo: 'Spoiler sem aviso', detalhe: 'Revela o final de uma personagem sem marcar como spoiler.', status: 'pendente', quando: 'há 1 dia' },
  { id: 'rp3', alvo: 'comment', alvoId: 'c7', obraId: 'arcane', denuncianteId: 'u-caio', motivo: 'Spam', detalhe: '', status: 'dispensado', quando: 'há 3 dias' },
];

export const CONVERSAS_INICIAIS: Conversation[] = [
  { id: 'cv1', tipo: 'privado', membros: ['u-demo', 'u-emanuel'] },
  { id: 'cv2', tipo: 'grupo', nome: 'Squad Pandora', membros: ['u-demo', 'u-emanuel', 'u-pedro', 'u-alter'] },
  { id: 'cv3', tipo: 'privado', membros: ['u-demo', 'u-marina'] },
];

export const MENSAGENS_INICIAIS: Message[] = [
  { id: 'm1', convId: 'cv1', autorId: 'u-emanuel', texto: 'Terminou Arcane? Preciso conversar sobre o final.', hora: '19:42' },
  { id: 'm2', convId: 'cv1', autorId: 'u-demo', texto: 'Quase! Falta um episódio. Sem spoilers, por favor.', hora: '19:45' },
  { id: 'm3', convId: 'cv1', autorId: 'u-emanuel', texto: 'Prometo. Olha a trilha que mais gostei:', hora: '19:46', anexoObraId: 'arcane-ost' },
  { id: 'm4', convId: 'cv2', autorId: 'u-pedro', texto: 'Quem topa maratonar The Witcher no fim de semana?', hora: '10:03' },
  { id: 'm5', convId: 'cv2', autorId: 'u-alter', texto: 'Eu topo, mas só se for depois de zerar o jogo.', hora: '10:11' },
  { id: 'm6', convId: 'cv2', autorId: 'u-emanuel', texto: 'Segue a página do jogo para quem ainda não viu:', hora: '10:15', anexoObraId: 'witcher-3' },
  { id: 'm7', convId: 'cv3', autorId: 'u-marina', texto: 'Indico Cosmos, combina com seu gosto por ficção científica.', hora: 'ontem' },
];

export const ATIVIDADES_INICIAIS: Activity[] = [
  { id: 'a1', userId: 'u-emanuel', acao: 'avaliou', obraId: 'arcane', nota: 5.0, quando: 'há 2 h' },
  { id: 'a2', userId: 'u-pedro', acao: 'concluiu', obraId: 'duna-livro', quando: 'há 5 h' },
  { id: 'a3', userId: 'u-alter', acao: 'adicionou', obraId: 'witcher-serie', quando: 'ontem' },
  { id: 'a4', userId: 'u-rodrigo', acao: 'avaliou', obraId: 'in-rainbows', nota: 4.7, quando: 'ontem' },
  { id: 'a5', userId: 'u-marina', acao: 'comentou', obraId: 'witcher-3', quando: 'há 1 dia' },
  { id: 'a6', userId: 'u-caio', acao: 'concluiu', obraId: 'hollow-knight', quando: 'há 2 dias' },
  { id: 'a7', userId: 'u-emanuel', acao: 'adicionou', obraId: 'cosmos', quando: 'há 2 dias' },
  { id: 'a8', userId: 'u-marina', acao: 'avaliou', obraId: 'florence', nota: 4.6, quando: 'há 3 dias' },
  { id: 'a9', userId: 'u-pedro', acao: 'avaliou', obraId: 'blade-runner-2049', nota: 4.2, quando: 'há 4 dias' },
  { id: 'a10', userId: 'u-alter', acao: 'concluiu', obraId: 'witcher-livro', quando: 'há 5 dias' },
];
