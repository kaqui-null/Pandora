export type Role = 'usuario' | 'admin';

export interface User {
  id: string;
  usuario: string;
  nome: string;
  email: string;
  senha: string;
  bio: string;
  role: Role;
  avatarColor: string;
  avatarUri?: string;
  seguidores: number;
}

export type BacklogStatus = 'depois' | 'andamento' | 'concluido';
export interface BacklogItem {
  obraId: string;
  status: BacklogStatus;
}
/** Diário de consumo (REL01): obras concluídas. `em` = AAAA-MM-DD. */
export interface DiarioEntry {
  obraId: string;
  nota?: number;
  em: string;
}

export interface Review {
  id: string;
  obraId: string;
  userId: string;
  nota: number;
  texto: string;
  quando: string;
  oculto?: boolean;
}

export interface Comment {
  id: string;
  obraId: string;
  parentId: string | null;
  userId: string;
  texto: string;
  quando: string;
  curtidas: string[];
  oculto?: boolean;
  excluido?: boolean;
}

export type ReportTarget = 'review' | 'comment';
export type ReportStatus = 'pendente' | 'ocultado' | 'removido' | 'dispensado';
export interface Report {
  id: string;
  alvo: ReportTarget;
  alvoId: string;
  obraId: string;
  denuncianteId: string;
  motivo: string;
  detalhe: string;
  status: ReportStatus;
  quando: string;
}

export interface Conversation {
  id: string;
  tipo: 'privado' | 'grupo';
  nome?: string;
  membros: string[];
}
export interface Message {
  id: string;
  convId: string;
  autorId: string;
  texto: string;
  hora: string;
  anexoObraId?: string;
  apagada?: boolean;
}

export interface Activity {
  id: string;
  userId: string;
  acao: 'avaliou' | 'concluiu' | 'adicionou' | 'comentou';
  obraId: string;
  nota?: number;
  quando: string;
}
