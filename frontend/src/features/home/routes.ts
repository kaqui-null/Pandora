import type { Href } from 'expo-router';

/**
 * Destinos da Home. Por enquanto só existem as telas "/" e "/explore";
 * quando as telas de catálogo, backlog, universos e obra forem criadas,
 * troque os valores abaixo (ex.: '/catalogo', '/backlog', '/universos').
 */
export const HOME_ROUTES = {
  catalogo: '/explore',
  backlog: '/explore',
  universos: '/explore',
  obra: '/explore',
} as const satisfies Record<string, Href>;
