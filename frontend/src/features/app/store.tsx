import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';


import { CATALOGO_INICIAL, type CatalogObra } from './catalog';
import {
  ATIVIDADES_INICIAIS,
  BACKLOG_INICIAL,
  COMENTARIOS_INICIAIS,
  CONVERSAS_INICIAIS,
  DENUNCIAS_INICIAIS,
  DIARIO_INICIAL,
  MENSAGENS_INICIAIS,
  REVIEWS_INICIAIS,
  SEGUINDO_INICIAL,
  USUARIOS_INICIAIS,
} from './seed';
import { apiRequest, setAuthToken, type AuthResponse } from './api';
import { clearSession, loadSession, saveSession } from './session';

import type {
  Activity,
  BacklogItem,
  BacklogStatus,
  Comment,
  Conversation,
  DiarioEntry,
  Message,
  Report,
  ReportTarget,
  Review,
  Role,
  User,
} from './types';

export const CODIGO_RECUPERACAO = '123456';

const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const hoje = () => new Date().toISOString().slice(0, 10);
const horaAgora = () => new Date().toTimeString().slice(0, 5);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (s: string) => EMAIL_RE.test(s.trim());

type Result = { ok: true } | { ok: false; erro: string; campo?: string };
type Tone = 'ok' | 'erro' | 'info';

interface Store {
  /* sessão */
  me: User | null;
  login: (email: string, senha: string) => Promise<Result>;
  loginDemo: (role: Role) => void;
  logout: () => void;
  register: (d: { nome: string; usuario: string; email: string; senha: string }) => Promise<Result>;
  startRecovery: (email: string) => void;
  confirmCode: (email: string, codigo: string) => Result;
  resetPassword: (email: string, nova: string) => Result;
  updateProfile: (p: Partial<Pick<User, 'nome' | 'usuario' | 'bio' | 'avatarColor' | 'avatarUri'>>) => Result;
  deleteAccount: () => void;

  /* pessoas */
  users: User[];
  userById: (id: string) => User | undefined;
  following: string[];
  toggleFollow: (userId: string) => void;

  /* catálogo */
  catalog: CatalogObra[];
  obraById: (id: string) => CatalogObra | undefined;
  mediaObra: (id: string) => { media: number; total: number };
  addObra: (o: CatalogObra) => void;
  updateObra: (o: CatalogObra) => void;
  removeObra: (id: string) => void;

  /* backlog e diário */
  backlog: BacklogItem[];
  diario: DiarioEntry[];
  addToBacklog: (obraId: string) => boolean;
  setStatus: (obraId: string, status: BacklogStatus) => void;
  removeFromBacklog: (obraId: string) => void;
  reabrir: (obraId: string) => void;

  /* avaliações e comentários */
  reviews: Review[];
  saveReview: (obraId: string, nota: number, texto: string) => void;
  removeReview: (obraId: string) => void;
  comments: Comment[];
  addComment: (obraId: string, texto: string, parentId: string | null) => void;
  toggleLike: (commentId: string) => void;
  deleteComment: (commentId: string) => void;

  /* denúncias */
  reports: Report[];
  denunciar: (d: { alvo: ReportTarget; alvoId: string; obraId: string; motivo: string; detalhe: string }) => boolean;
  resolveReport: (id: string, acao: 'ocultar' | 'remover' | 'dispensar') => void;

  /* mensagens */
  conversations: Conversation[];
  messages: Message[];
  createConversation: (membros: string[], nome?: string) => string;
  sendMessage: (convId: string, texto: string, anexoObraId?: string) => void;
  deleteMessage: (id: string) => void;
  leaveGroup: (convId: string) => void;

  /* feed */
  activities: Activity[];

  /* aviso rápido */
  toast: { msg: string; tone: Tone } | null;
  notify: (msg: string, tone?: Tone) => void;
}

const Ctx = createContext<Store | null>(null);

export function useApp(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useApp precisa estar dentro de <AppProvider>');
  return s;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(USUARIOS_INICIAIS);
  const [meId, setMeId] = useState<string | null>(null);
  const [followMap, setFollowMap] = useState<Record<string, string[]>>(SEGUINDO_INICIAL);
  const [catalog, setCatalog] = useState<CatalogObra[]>(CATALOGO_INICIAL);
  const [backlogMap, setBacklogMap] = useState(BACKLOG_INICIAL);
  const [diarioMap, setDiarioMap] = useState(DIARIO_INICIAL);
  const [reviews, setReviews] = useState<Review[]>(REVIEWS_INICIAIS);
  const [comments, setComments] = useState<Comment[]>(COMENTARIOS_INICIAIS);
  const [reports, setReports] = useState<Report[]>(DENUNCIAS_INICIAIS);
  const [conversations, setConversations] = useState<Conversation[]>(CONVERSAS_INICIAIS);
  const [messages, setMessages] = useState<Message[]>(MENSAGENS_INICIAIS);
  const [activities, setActivities] = useState<Activity[]>(ATIVIDADES_INICIAIS);
  const [toast, setToast] = useState<{ msg: string; tone: Tone } | null>(null);

  const me = useMemo(() => users.find((x) => x.id === meId) ?? null, [users, meId]);

  /* restaura a sessão salva ao abrir ou recarregar o app */
  useEffect(() => {
    let ativo = true;
    loadSession().then((s) => {
      if (!ativo || !s) return;
      setAuthToken(s.token);
      const a = s.usuario;
      const user: User = {
        id: String(a.id),
        usuario: a.nomeUsuario,
        nome: a.nomeExibicao,
        email: a.email,
        senha: '',
        bio: a.bio || '',
        role: a.tipoPerfil === 'ADMIN' ? 'admin' : 'usuario',
        avatarColor: '#F5AE4B',
        avatarUri: a.fotoPerfil || undefined,
        seguidores: 0,
      };
      setUsers((list) => (list.some((u) => u.id === user.id) ? list : [user, ...list]));
      setMeId((atual) => atual ?? user.id);
    });
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const notify = useCallback((msg: string, tone: Tone = 'ok') => setToast({ msg, tone }), []);

  const pushActivity = (a: Omit<Activity, 'id' | 'quando' | 'userId'>) => {
    if (!meId) return;
    setActivities((list) => [{ id: uid('a'), userId: meId, quando: 'agora', ...a }, ...list]);
  };

  /* ───── sessão ───── */
  const login: Store['login'] = async (email, senha) => {
    try {
      const response = await apiRequest<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), senha }),
      });
      setAuthToken(response.token);
      saveSession({ token: response.token, usuario: response.usuario });
      const apiUser = response.usuario;
      const user: User = {
        id: String(apiUser.id),
        usuario: apiUser.nomeUsuario,
        nome: apiUser.nomeExibicao,
        email: apiUser.email,
        senha: '',
        bio: apiUser.bio || '',
        role: apiUser.tipoPerfil === 'ADMIN' ? 'admin' : 'usuario',
        avatarColor: '#F5AE4B',
        avatarUri: apiUser.fotoPerfil || undefined,
        seguidores: 0,
      };
      setUsers((list) => {
        const exists = list.some((item) => item.id === user.id);
        return exists ? list.map((item) => (item.id === user.id ? { ...item, ...user } : item)) : [user, ...list];
      });
      setMeId(user.id);
      notify(`Bem-vindo(a), ${user.nome.split(' ')[0]}!`);
      return { ok: true };
    } catch (error) {
      setAuthToken(null);
      return { ok: false, erro: error instanceof Error ? error.message : 'Não foi possível entrar.' };
    }
  };

  const loginDemo: Store['loginDemo'] = (role) => {
    const user = users.find((x) => x.id === (role === 'admin' ? 'u-admin' : 'u-demo'));
    if (user) {
      setMeId(user.id);
      notify(role === 'admin' ? 'Conectado como administrador (demo).' : 'Conectado como usuário (demo).');
    }
  };

  const logout = () => {
    setAuthToken(null);
    clearSession();
    setMeId(null);
    notify('Você saiu da sua conta.', 'info');
  };

  const register: Store['register'] = async ({ nome, usuario, email, senha }) => {
    try {
      const response = await apiRequest<AuthResponse>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ nome: nome.trim(), usuario: usuario.trim(), email: email.trim(), senha }),
      });
      setAuthToken(response.token);
      saveSession({ token: response.token, usuario: response.usuario });
      const apiUser = response.usuario;
      const novo: User = {
        id: String(apiUser.id),
        usuario: apiUser.nomeUsuario,
        nome: apiUser.nomeExibicao,
        email: apiUser.email,
        senha: '',
        bio: '',
        role: apiUser.tipoPerfil === 'ADMIN' ? 'admin' : 'usuario',
        avatarColor: '#F5AE4B',
        seguidores: 0,
      };
      setUsers((list) => [novo, ...list]);
      setMeId(novo.id);
      notify('Conta criada! Bem-vindo(a) ao Pandora.');
      return { ok: true };
    } catch (error) {
      setAuthToken(null);
      const message = error instanceof Error ? error.message : 'Não foi possível criar a conta.';
      return { ok: false, campo: message.toLowerCase().includes('usuário') || message.toLowerCase().includes('email') ? 'email' : undefined, erro: message };
    }
  };

  const startRecovery: Store['startRecovery'] = (email) => {
    notify(`Se houver conta para ${email.trim()}, enviamos um código.`, 'info');
  };

  const confirmCode: Store['confirmCode'] = (email, codigo) => {
    const existe = users.some((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!existe || codigo.trim() !== CODIGO_RECUPERACAO)
      return { ok: false, erro: 'Código inválido ou expirado.' };
    return { ok: true };
  };

  const resetPassword: Store['resetPassword'] = (email, nova) => {
    const alvo = users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!alvo) return { ok: false, erro: 'Não foi possível redefinir a senha.' };
    setUsers((l) => l.map((x) => (x.id === alvo.id ? { ...x, senha: nova } : x)));
    notify('Senha redefinida. Entre com a nova senha.');
    return { ok: true };
  };

  const updateProfile: Store['updateProfile'] = (p) => {
    if (!me) return { ok: false, erro: 'Sessão expirada.' };
    if (p.usuario && users.some((x) => x.id !== me.id && x.usuario.toLowerCase() === p.usuario!.toLowerCase()))
      return { ok: false, campo: 'usuario', erro: 'Este nome de usuário já está em uso.' };
    setUsers((l) => l.map((x) => (x.id === me.id ? { ...x, ...p } : x)));
    notify('Perfil atualizado.');
    return { ok: true };
  };

  const deleteAccount = () => {
    if (!me) return;
    // RN13: avaliações e comentários saem da exibição pública
    setReviews((l) => l.filter((r) => r.userId !== me.id));
    setComments((l) => l.map((c) => (c.userId === me.id ? { ...c, excluido: true } : c)));
    setUsers((l) => l.filter((x) => x.id !== me.id));
    setAuthToken(null);
    clearSession();
    setMeId(null);
    notify('Conta e dados excluídos.', 'info');
  };

  /* ───── pessoas ───── */
  const userById = (id: string) => users.find((x) => x.id === id);
  const following = me ? (followMap[me.id] ?? []) : [];
  const toggleFollow = (userId: string) => {
    if (!me) return;
    if (userId === me.id) return; // RN13
    setFollowMap((m) => {
      const atual = m[me.id] ?? [];
      const novo = atual.includes(userId) ? atual.filter((x) => x !== userId) : [...atual, userId];
      return { ...m, [me.id]: novo };
    });
  };

  /* ───── catálogo ───── */
  const obraById = (id: string) => catalog.find((o) => o.id === id);
  const mediaObra: Store['mediaObra'] = (id) => {
    const base = obraById(id)?.nota ?? 0;
    const lista = reviews.filter((r) => r.obraId === id && !r.oculto);
    const soma = lista.reduce((a, r) => a + r.nota, 0);
    const media = (base * 3 + soma) / (3 + lista.length);
    return { media: Math.round(media * 10) / 10, total: lista.length };
  };
  const addObra = (o: CatalogObra) => {
    setCatalog((l) => [o, ...l]);
    notify('Obra cadastrada.');
  };
  const updateObra = (o: CatalogObra) => {
    setCatalog((l) => l.map((x) => (x.id === o.id ? o : x)));
    notify('Obra atualizada.');
  };
  const removeObra = (id: string) => {
    setCatalog((l) => l.filter((x) => x.id !== id));
    notify('Obra removida do catálogo.', 'info');
  };

  /* ───── backlog e diário ───── */
  const backlog = me ? (backlogMap[me.id] ?? []) : [];
  const diario = me ? (diarioMap[me.id] ?? []) : [];
  const setMyBacklog = (fn: (l: BacklogItem[]) => BacklogItem[]) => {
    if (!me) return;
    setBacklogMap((m) => ({ ...m, [me.id]: fn(m[me.id] ?? []) }));
  };
  const setMyDiario = (fn: (l: DiarioEntry[]) => DiarioEntry[]) => {
    if (!me) return;
    setDiarioMap((m) => ({ ...m, [me.id]: fn(m[me.id] ?? []) }));
  };

  const addToBacklog: Store['addToBacklog'] = (obraId) => {
    if (!me) return false;
    if (backlog.some((i) => i.obraId === obraId)) {
      notify('Esta obra já está na sua lista.', 'info'); // RN08
      return false;
    }
    setMyBacklog((l) => [...l, { obraId, status: 'depois' }]);
    pushActivity({ acao: 'adicionou', obraId });
    notify('Adicionada ao Para Depois.');
    return true;
  };

  const setStatus: Store['setStatus'] = (obraId, status) => {
    if (!me) return;
    if (status === 'concluido') {
      const minha = reviews.find((r) => r.obraId === obraId && r.userId === me.id);
      setMyBacklog((l) => l.filter((i) => i.obraId !== obraId)); // RN08: sai da lista ao concluir
      setMyDiario((l) => [{ obraId, nota: minha?.nota, em: hoje() }, ...l.filter((d) => d.obraId !== obraId)]);
      pushActivity({ acao: 'concluiu', obraId });
      notify('Concluída! Registrada no seu diário.');
      return;
    }
    setMyBacklog((l) => l.map((i) => (i.obraId === obraId ? { ...i, status } : i)));
  };

  const removeFromBacklog = (obraId: string) => {
    setMyBacklog((l) => l.filter((i) => i.obraId !== obraId));
    notify('Removida do Para Depois.', 'info');
  };

  const reabrir = (obraId: string) => {
    setMyDiario((l) => l.filter((d) => d.obraId !== obraId));
    setMyBacklog((l) => (l.some((i) => i.obraId === obraId) ? l : [...l, { obraId, status: 'depois' }]));
    notify('Voltou para o Para Depois.', 'info');
  };

  /* ───── avaliações e comentários ───── */
  const saveReview: Store['saveReview'] = (obraId, nota, texto) => {
    if (!me) return;
    const n = Math.round(Math.min(5, Math.max(0, nota)) * 10) / 10; // RN04
    setReviews((l) => {
      const existe = l.some((r) => r.obraId === obraId && r.userId === me.id);
      if (existe) {
        return l.map((r) => (r.obraId === obraId && r.userId === me.id ? { ...r, nota: n, texto, quando: 'editada agora' } : r));
      }
      return [{ id: uid('rv'), obraId, userId: me.id, nota: n, texto, quando: 'agora' }, ...l]; // RN03
    });
    pushActivity({ acao: 'avaliou', obraId, nota: n });
    notify('Avaliação salva.');
  };

  const removeReview = (obraId: string) => {
    if (!me) return;
    setReviews((l) => l.filter((r) => !(r.obraId === obraId && r.userId === me.id)));
    notify('Avaliação removida.', 'info');
  };

  const addComment: Store['addComment'] = (obraId, texto, parentId) => {
    if (!me || !texto.trim()) return;
    setComments((l) => [
      ...l,
      { id: uid('c'), obraId, parentId, userId: me.id, texto: texto.trim(), quando: 'agora', curtidas: [] },
    ]);
    pushActivity({ acao: 'comentou', obraId });
  };

  const toggleLike = (commentId: string) => {
    if (!me) return;
    setComments((l) =>
      l.map((c) =>
        c.id === commentId
          ? { ...c, curtidas: c.curtidas.includes(me.id) ? c.curtidas.filter((x) => x !== me.id) : [...c.curtidas, me.id] }
          : c,
      ),
    );
  };

  const deleteComment = (commentId: string) => {
    if (!me) return;
    // RN05: apenas o autor ou um moderador pode excluir
    setComments((l) =>
      l.map((c) => (c.id === commentId && (c.userId === me.id || me.role === 'admin') ? { ...c, excluido: true } : c)),
    );
    notify('Comentário excluído.', 'info');
  };

  /* ───── denúncias ───── */
  const denunciar: Store['denunciar'] = (d) => {
    if (!me) return false;
    if (reports.some((r) => r.alvoId === d.alvoId && r.denuncianteId === me.id && r.status === 'pendente')) {
      notify('Você já denunciou este conteúdo.', 'info');
      return false;
    }
    setReports((l) => [{ id: uid('rp'), denuncianteId: me.id, status: 'pendente', quando: 'agora', ...d }, ...l]);
    notify('Denúncia enviada para análise da moderação.');
    return true;
  };

  const resolveReport: Store['resolveReport'] = (id, acao) => {
    const rep = reports.find((r) => r.id === id);
    if (!rep) return;
    const status = acao === 'ocultar' ? 'ocultado' : acao === 'remover' ? 'removido' : 'dispensado';
    setReports((l) => l.map((r) => (r.id === id ? { ...r, status } : r)));
    if (acao === 'ocultar') {
      if (rep.alvo === 'review') setReviews((l) => l.map((r) => (r.id === rep.alvoId ? { ...r, oculto: true } : r)));
      else setComments((l) => l.map((c) => (c.id === rep.alvoId ? { ...c, oculto: true } : c)));
    }
    if (acao === 'remover') {
      if (rep.alvo === 'review') setReviews((l) => l.filter((r) => r.id !== rep.alvoId));
      else setComments((l) => l.map((c) => (c.id === rep.alvoId ? { ...c, excluido: true } : c)));
    }
    notify(acao === 'dispensar' ? 'Denúncia dispensada.' : 'Moderação aplicada.');
  };

  /* ───── mensagens ───── */
  const createConversation: Store['createConversation'] = (membros, nome) => {
    if (!me) return '';
    const todos = Array.from(new Set([me.id, ...membros]));
    if (todos.length === 2) {
      const existente = conversations.find(
        (c) => c.tipo === 'privado' && todos.every((m) => c.membros.includes(m)),
      );
      if (existente) return existente.id;
    }
    const id = uid('cv');
    setConversations((l) => [
      { id, tipo: todos.length > 2 ? 'grupo' : 'privado', nome: todos.length > 2 ? nome?.trim() || 'Novo grupo' : undefined, membros: todos },
      ...l,
    ]);
    return id;
  };

  const sendMessage: Store['sendMessage'] = (convId, texto, anexoObraId) => {
    if (!me || (!texto.trim() && !anexoObraId)) return;
    setMessages((l) => [
      ...l,
      { id: uid('m'), convId, autorId: me.id, texto: texto.trim(), hora: horaAgora(), anexoObraId },
    ]);
  };

  const deleteMessage = (id: string) => {
    if (!me) return;
    setMessages((l) =>
      l.map((m) => (m.id === id && m.autorId === me.id ? { ...m, apagada: true, texto: '', anexoObraId: undefined } : m)),
    );
  };

  const leaveGroup = (convId: string) => {
    if (!me) return;
    setConversations((l) =>
      l
        .map((c) => (c.id === convId ? { ...c, membros: c.membros.filter((x) => x !== me.id) } : c))
        .filter((c) => c.membros.length > 0),
    );
    notify('Você saiu do grupo.', 'info');
  };

  const value: Store = {
    me, login, loginDemo, logout, register, startRecovery, confirmCode, resetPassword, updateProfile, deleteAccount,
    users, userById, following, toggleFollow,
    catalog, obraById, mediaObra, addObra, updateObra, removeObra,
    backlog, diario, addToBacklog, setStatus, removeFromBacklog, reabrir,
    reviews, saveReview, removeReview, comments, addComment, toggleLike, deleteComment,
    reports, denunciar, resolveReport,
    conversations, messages, createConversation, sendMessage, deleteMessage, leaveGroup,
    activities, toast, notify,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}