import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  // Página inicial da demo: o que é a lib, instalação em 1 comando,
  // cartões para os 3 exemplos + vitrine, selos de a11y/tema, links pro
  // repo e pro pacote. Primeira coisa que quem abre a demo vê.
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./home/home').then((m) => m.HomeComponent),
    title: 'ng-m3 — biblioteca de componentes Angular com Material Design 3',
  },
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
  // Guia curto de tema: claro/escuro, cor da marca e preferência do
  // sistema, com um alternador real ligado ao ThemeService da lib.
  {
    path: 'theme-guide',
    loadComponent: () =>
      import('./theme-guide/theme-guide').then((m) => m.ThemeGuideComponent),
    title: 'Tema — ng-m3',
  },
  // Escolhe a cor principal (6 sugestões + seletor livre), claro/escuro, e
  // vê botão, chip, campo, cartão e abas reagindo na hora — com o bloco de
  // código das variáveis CSS geradas, pronto pra copiar.
  {
    path: 'tema-ao-vivo',
    loadComponent: () =>
      import('./tema-ao-vivo/tema-ao-vivo').then((m) => m.TemaAoVivoComponent),
    title: 'Tema ao vivo — ng-m3',
  },
  // Guia de formulários: cada controle ligado ao Signal Forms, com o estado do
  // campo ao vivo, o código que a própria página executa e os erros comuns.
  {
    path: 'guia-formularios',
    loadComponent: () =>
      import('./guia-formularios/guia-formularios').then((m) => m.GuiaFormulariosComponent),
    title: 'Formulários — ng-m3',
  },
  // Formulário completo (texto, select, chips, checkbox, botões) feito só
  // com componentes do ng-m3 — validação via Signal Forms oficial.
  {
    path: 'exemplo-cadastro',
    loadComponent: () =>
      import('./cadastro-exemplo/cadastro-exemplo').then(
        (m) => m.CadastroExemploComponent,
      ),
    title: 'Exemplo: cadastro — ng-m3',
  },
  // Lista com busca, chips de filtro e os 4 estados (carregando, com
  // dados, vazio, erro) feita só com componentes do ng-m3 — sem rede.
  {
    path: 'exemplo-lista',
    loadComponent: () =>
      import('./lista-exemplo/lista-exemplo').then(
        (m) => m.ListaExemploComponent,
      ),
    title: 'Exemplo: lista — ng-m3',
  },
  // Painel com navegação lateral (vira barra inferior no celular), abas,
  // cartões de indicador e uma lista, feito só com componentes do ng-m3 —
  // dados fixos de exemplo, sem rede.
  {
    path: 'exemplo-painel',
    loadComponent: () =>
      import('./painel-exemplo/painel-exemplo').then(
        (m) => m.PainelExemploComponent,
      ),
    title: 'Exemplo: painel — ng-m3',
  },
  // Tela de preferências (interruptor, grupo de opções, seletor, controle
  // deslizante, campo de texto) feita só com componentes do ng-m3 —
  // salvar/descartar com aviso de alterações não salvas, estado guardado
  // no navegador e "Voltar ao padrão".
  {
    path: 'exemplo-configuracoes',
    loadComponent: () =>
      import('./configuracoes-exemplo/configuracoes-exemplo').then(
        (m) => m.ConfiguracoesExemploComponent,
      ),
    title: 'Exemplo: configurações — ng-m3',
  },
  // Assistente em 3 etapas (dados pessoais, endereço, revisão) feito só com
  // componentes do ng-m3 — indicador de progresso, validação por etapa com
  // foco no 1º campo inválido, voltar sem perder dados, revisão e envio
  // simulado (sucesso/erro), sem rede.
  {
    path: 'exemplo-formulario-etapas',
    loadComponent: () =>
      import('./formulario-etapas-exemplo/formulario-etapas-exemplo').then(
        (m) => m.FormularioEtapasExemploComponent,
      ),
    title: 'Exemplo: formulário em etapas — ng-m3',
  },
  // Login (e-mail/senha com mostrar/ocultar, lembrar de mim), erro de
  // credencial simulado, bloqueio após 3 tentativas com contagem, e
  // recuperação de senha em 2 passos — tudo com componentes do ng-m3,
  // sem rede.
  {
    path: 'exemplo-entrar',
    loadComponent: () =>
      import('./exemplo-entrar/exemplo-entrar').then((m) => m.ExemploEntrarComponent),
    title: 'Exemplo: entrar na conta — ng-m3',
  },
  // Tabela de pedidos feita só com componentes do ng-m3 — busca, chips de
  // filtro, caixa de seleção, menu de linha e paginação — com ordenação por
  // coluna (aria-sort), seleção em lote e os estados vazio/carregando, sem
  // rede. Em 360px a tabela vira cartões, sem rolagem lateral.
  {
    path: 'exemplo-tabela',
    loadComponent: () =>
      import('./exemplo-tabela/exemplo-tabela').then(
        (m) => m.ExemploTabelaComponent,
      ),
    title: 'Exemplo: tabela — ng-m3',
  },
];
