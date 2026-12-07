import { Platform } from 'react-native';

function defaultApiUrl() {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
  if (Platform.OS === 'android') return 'http://10.0.2.2:3000';
  return 'http://localhost:3000';
}

export const API_URL = defaultApiUrl();

let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (authToken) headers.set('Authorization', `Bearer ${authToken}`);

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const text = await response.text();
  let data: any = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = { error: text }; }
  }

  if (!response.ok) {
    throw new Error(data?.error || data?.message || `Erro da API (${response.status})`);
  }
  return data as T;
}

export type ApiUser = {
  id: number;
  nomeUsuario: string;
  nomeExibicao: string;
  email: string;
  fotoPerfil?: string | null;
  bio?: string | null;
  tipoPerfil?: string;
};

export type AuthResponse = {
  token: string;
  usuario: ApiUser;
};
