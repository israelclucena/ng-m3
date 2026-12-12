import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  // Vitrine com os 10 componentes mais prontos da lib + exemplos copiáveis.
  {
    path: 'showcase',
    loadComponent: () =>
      import('./showcase/showcase').then((m) => m.ShowcaseComponent),
    title: 'Showcase — @israel-ui/core',
  },
  // Vitrine de 1 página com os 6 componentes mais usados — screenshot
  // claro/escuro para o README de npm.
  {
    path: 'readme-demo',
    loadComponent: () =>
      import('./readme-showcase/readme-showcase').then(
        (m) => m.ReadmeShowcaseComponent,
      ),
    title: 'README Demo — @israel-ui/core',
  },
];
