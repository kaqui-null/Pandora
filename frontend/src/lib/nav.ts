import { useRouter, type Href } from 'expo-router';

/** Navegação tolerante: aceita caminhos como string (as rotas tipadas só são geradas ao iniciar o Expo). */
export function useGo() {
  const router = useRouter();
  return {
    push: (path: string) => router.push(path as Href),
    replace: (path: string) => router.replace(path as Href),
    back: () => (router.canGoBack() ? router.back() : router.replace('/' as Href)),
  };
}
