import type { Href } from 'expo-router';

/** Destinos da Home (os planetas e os botões do hero). */
export const HOME_ROUTES = {
  catalogo: '/catalogo' as Href,
  backlog: '/backlog' as Href,
  tempoLivre: '/backlog?sugestao=1' as Href,
  universos: '/universo/witcher' as Href,
  comunidade: '/feed' as Href,
  obra: '/obra/witcher-3' as Href,
};
