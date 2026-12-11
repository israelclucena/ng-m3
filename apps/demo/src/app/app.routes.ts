import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  // Vitrine com os 10 componentes mais prontos da lib + exemplos copiáveis.
  {
    path: 'showcase',
    loadComponent: () =>
      import('./showcase/showcase').then((m) => m.ShowcaseComponent),
    title: 'Showcase — @israel-ui/core',
  },
];
