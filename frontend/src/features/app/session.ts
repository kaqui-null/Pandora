import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ApiUser } from './api';

const KEY = 'pandora:session';

export type Session = { token: string; usuario: ApiUser };

// O JWT carrega a data de expiração no payload (campo exp, em segundos)
function tokenExpirado(token: string) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    return !payload.exp || payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

export async function saveSession(s: Session) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

export async function clearSession() {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch {}
}

export async function loadSession(): Promise<Session | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    if (!s?.token || !s?.usuario || tokenExpirado(s.token)) {
      await clearSession();
      return null;
    }
    return s;
  } catch {
    return null;
  }
}