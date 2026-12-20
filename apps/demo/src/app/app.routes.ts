import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  // Vitrine com os 11 componentes mais prontos da lib + exemplos copiáveis.
  {
    path: 'showcase',
    loadComponent: () =>
      import('./showcase/showcase').then((m) => m.ShowcaseComponent),
    title: 'Showcase — ng-m3',
  },
  // Vitrine de 1 página com os 6 componentes mais usados — screenshot
  // claro/escuro para o README de npm.
  {
    path: 'readme-demo',
    loadComponent: () =>
      import('./readme-showcase/readme-showcase').then(
        (m) => m.ReadmeShowcaseComponent,
      ),
    title: 'README Demo — ng-m3',
  },
];
