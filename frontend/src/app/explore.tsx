import { Redirect, type Href } from 'expo-router';

/** Rota antiga do template: agora o catálogo vive em /catalogo. */
export default function ExploreRedirect() {
  return <Redirect href={'/catalogo' as Href} />;
}
