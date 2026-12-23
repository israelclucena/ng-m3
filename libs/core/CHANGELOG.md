# Changelog — `ng-m3`

## Unreleased

### 🐛 Fixes

- **input:** `<iu-input [formField]>` (Signal Forms) não escrevia o valor
  digitado no `FieldTree` quando o host esquecia de importar a diretiva
  `FormField` de `@angular/forms/signals` — com `CUSTOM_ELEMENTS_SCHEMA` no
  `InputComponent`, o Angular engolia o binding desconhecido em silêncio em
  vez de falhar, deixando o formulário sempre "vazio" para quem submetia.
  Corrigido importando `FormField` nos exemplos `cadastro-exemplo` e
  `formulario-etapas-exemplo`. `select`/`checkbox`/`switch`/`radio`/`slider`
  não sofrem este defeito (ainda não implementam o contrato
  `FormValueControl`/`FormCheckboxControl`, então `[formField]` falha alto
  com erro em vez de engolir o valor).

### 🚀 Features

- **button/chip/input:** entry points secundários `ng-m3/button`,
  `ng-m3/chip` e `ng-m3/input` — quem importa só o botão registra apenas os
  elementos `@material/web` do botão (~6), não os ~60 que o entry point
  principal `ng-m3` registra para a biblioteca inteira. `ButtonComponent`,
  `ChipComponent`/`ChipSetComponent` e `InputComponent` moram só nesses
  entry points (fonte única); `ng-m3` reexporta de lá, sem duplicar o
  componente, para quem já importa pelo ponto de entrada principal.

## 0.2.0 — 2026-12-21

### 🚀 Features

- **input:** `InputComponent` ganha `focus()` — move o foco programaticamente
  para o campo real (delega para o `md-outlined-text-field`/
  `md-filled-text-field` interno). Satisfaz o contrato `FormUiControl` do
  Signal Forms, usado por exemplo para levar o foco ao 1º campo inválido no
  submit de um formulário.

### 🐛 Fixes

- **chip:** `iu-chip-set` (`IuChipSetComponent`) passa a agrupar os chips
  como o `md-chip-set` do Material Web espera — os `md-*-chip` nativos
  passam a renderizar como filhos diretos do `md-chip-set`, sem o wrapper
  `<iu-chip>` no meio. Antes disso, as setas `←`/`→` não navegavam entre os
  chips e cada um virava um stop de `Tab` independente, sem grupo
  acessível funcional.
- **chip:** a seleção de filter chip por clique e teclado (`Enter`/`Espaço`)
  agora dispara `selectedChange` de verdade. O componente escutava um
  evento `selected` que o `md-filter-chip` nunca emite — o estado interno
  alternava, mas quem usa `iu-chip-set` não era notificado.
- **empty-state:** o botão de ação do `EmptyStateComponent` troca os tokens
  `primary`/`on-primary` por `surface-container-highest`/`on-surface`. O
  `ThemeService` reescreve `--md-sys-color-primary` por tema mas não
  `--md-sys-color-on-primary`, o que derrubava o contraste abaixo de AA no
  tema escuro.

### 📝 Docs

- **tema:** guia de tema no README (claro/escuro, cor da marca, preferência
  do sistema) explicando `ThemeService.setMode`/`setPalette`.

## 0.1.1 — 2026-12-19

### Fixed

- **packaging:** the package is now built with the publishable Angular
  Package Format (flat `fesm2022` bundles and `types/`). `0.1.0` shipped
  unflattened `esm2022` output with extensionless imports: it worked with
  the Angular application builder, but strict ESM consumers (Node, Vitest)
  could not resolve it. No API changes.

### ⚠️ BREAKING CHANGE

- **core:** o pacote passa a chamar-se `ng-m3` (antes `@israelclucena/core`).
  Decisão do Israel em 2026-12-12: nome livre no npm (sem escopo),
  confirmado com `npm view ng-m3`. O entry point secundário também mudou,
  de `@israelclucena/core/map` para `ng-m3/map`. Nunca chegou a ser
  publicado sob o nome antigo, então não há quebra real de consumidores —
  é troca de nome antes da primeira publicação.

  ```diff
  - import { ButtonComponent } from '@israelclucena/core';
  + import { ButtonComponent } from 'ng-m3';
  ```

### 🐛 Fixes

- **core:** `@angular/forms` e `@angular/router` passam a ser
  `peerDependencies` reais de `libs/core`. O bundle principal já usa os
  dois (Signal Forms nos componentes `*-signal-form`, `Router`/`RouterLink`
  nas páginas de erro e no `AuthGuard`), mas não estavam declarados — quem
  instalava `@israelclucena/core` sem já ter `@angular/forms`/`@angular/router`
  no projeto tinha o build quebrado com `Could not resolve "@angular/forms"`
  (ou `"@angular/router"`), mesmo sem usar nenhum componente de formulário.
  Agora o `npm install` auto-instala os dois (peer dep, npm 7+) junto com
  `@israelclucena/core`.

### 🚀 Features

- **core:** `PropertyMapComponent` (e `PropertyMapMarker`, `MapCenter`,
  `MOCK_MAP_MARKERS`) mudou-se para o entry point secundário
  `@israelclucena/core/map`. Quem não importa o mapa não carrega mais o
  `leaflet` — nem como peer dependency obrigatória (agora opcional em
  `peerDependenciesMeta`), nem no bundle principal. Quem usa o mapa continua
  a importar normalmente, só que de `@israelclucena/core/map` em vez de
  `@israelclucena/core`.

  ```diff
  - import { PropertyMapComponent } from '@israelclucena/core';
  + import { PropertyMapComponent } from '@israelclucena/core/map';
  ```

## 0.1.0 (2026-12-17) — primeira publicação

Primeira versão deste pacote publicada de verdade no npm
(`npm view ng-m3 time` confirma `2026-12-17T13:27:14.139Z`; a entrada tinha
ficado registada com a data de preparação, 2026-12-12, cinco dias antes do
`npm publish` real). Não há release anterior real: a numeração
`1.0.0`/`1.0.1` que aparecia aqui antes desta entrada nunca chegou a ser
publicada — era gerada automaticamente pelo `nx release` a partir de
conventional commits (configuração `release.changelog.projectChangelogs` em
`nx.json`), mas o pacote nunca saiu deste repositório. A partir de `0.1.0` a
numeração segue semver pre-1.0:
**API pode mudar ou quebrar sem aviso entre versões `0.x`.** Ver a secção
"🧪 Estável vs Experimental" no `README.md` para o que já está consolidado
versus o que é superfície de portfólio ainda em movimento.

O histórico de construção real é extenso — 286 commits entre 2026-01-03 e
2026-12-11 tocaram `libs/core` (biblioteca M3 base: botões, cards, inputs,
etc.; os deep-modules `iu-card`/`iu-payment`; acessibilidade; migração para
Signal Forms; e o módulo de portfólio LisboaRent — reservas, mensagens,
calculadoras fiscais PT). Fica no `git log -- libs/core` do repositório, não
repetido commit a commit aqui.

<details>
<summary>Histórico pré-publicação gerado automaticamente (parcial, só até 2026-03-27 — mantido como registo, não representa o estado atual)</summary>

## 1.0.1 (2026-03-27)

### 🚀 Features

- **sprint-032:** upgrade Angular 21.1→21.2.6 + TypeScript 5.9→6.0.2, activate TEMPLATE_ARROW_FNS + TS60_COMPAT flags ([ed92729](https://github.com/israelclucena/ng-m3/commit/ed92729))
- **sprint-031:** ResourceSnapshot pattern, Zoneless CD, template event cleanup ([aafdf29](https://github.com/israelclucena/ng-m3/commit/aafdf29))
- **sprint-030:** add PaymentReceiptComponent, LandlordRevenueComponent, signal form union types ([008eb8f](https://github.com/israelclucena/ng-m3/commit/008eb8f))
- **sprint-029:** add PaymentService mock Stripe gateway + PaymentGatewayDemoComponent ([07b7ef8](https://github.com/israelclucena/ng-m3/commit/07b7ef8))
- **sprint-028:** add BookingCheckoutComponent multi-step flow + AvailabilityResourceService real-time polling ([08ff08d](https://github.com/israelclucena/ng-m3/commit/08ff08d))
- **sprint-027:** add PropertyAvailabilityComponent with signal-based calendar and booking integration ([fb7e369](https://github.com/israelclucena/ng-m3/commit/fb7e369))
- **sprint-027:** add resource() API service utility for async signal data fetching ([6f680e3](https://github.com/israelclucena/ng-m3/commit/6f680e3))
- **sprint-026:** migrate auth forms to createSignalForm(), enhance CI pipeline, fix TS 5.9.3 compat ([3bd381e](https://github.com/israelclucena/ng-m3/commit/3bd381e))
- **sprint-025:** add Playwright user flow E2E tests + Sprint 025 feature flags ([6c5f884](https://github.com/israelclucena/ng-m3/commit/6c5f884))
- **sprint-025:** migrate PropertyBookingComponent to createSignalForm() + upgrade Storybook to 10.3.0 ([0a9289f](https://github.com/israelclucena/ng-m3/commit/0a9289f))
- **sprint-024:** add WebVitalsService, WebVitalsWidget, signalForm utility, and Playwright E2E smoke tests ([55be652](https://github.com/israelclucena/ng-m3/commit/55be652))
- **sprint-023:** add SSR, error pages, HTTP error interceptor, and hydration ([6f6c62d](https://github.com/israelclucena/ng-m3/commit/6f6c62d))
- **sprint-022:** Angular Router + route-level lazy loading + signal debounce utility ([a8ed8f3](https://github.com/israelclucena/ng-m3/commit/a8ed8f3))
- **sprint-021:** add I18nService + LocaleSwitcher + PT-PT/EN-GB translations ([9b01cc1](https://github.com/israelclucena/ng-m3/commit/9b01cc1))
- **sprint-021:** add AdminPanel — moderation tabs for inquiries, bookings, reviews, properties ([52766ff](https://github.com/israelclucena/ng-m3/commit/52766ff))
- **sprint-020:** add PWA support — service worker, manifest, meta tags ([#6750](https://github.com/israelclucena/ng-m3/issues/6750))
- **sprint-020:** add PaymentFlow + LandlordAnalytics + wire into dashboard ([ba1ed92](https://github.com/israelclucena/ng-m3/commit/ba1ed92))
- **sprint-019:** add ReviewsModule — RatingDisplay, ReviewCard, PropertyReviews + stories ([42d0892](https://github.com/israelclucena/ng-m3/commit/42d0892))
- **sprint-019:** add PropertySearchService + GlobalSearchComponent + wire into dashboard ([a60d74f](https://github.com/israelclucena/ng-m3/commit/a60d74f))
- **sprint-018:** add Messaging module and NotificationBell + wire into dashboard ([3753730](https://github.com/israelclucena/ng-m3/commit/3753730))
- **sprint-016-017:** add UserProfile, MyBookings, MyFavourites, AddProperty, ManageListings + wire into dashboard ([2a668fd](https://github.com/israelclucena/ng-m3/commit/2a668fd))
- **sprint-014-015:** add PropertyBooking modal, AuthService, AuthLogin, AuthRegister + wire into dashboard ([26f94fd](https://github.com/israelclucena/ng-m3/commit/26f94fd))
- **sprint-013:** add PropertyMap (Leaflet), PropertyComparison, Paginator + wire into dashboard ([0becedb](https://github.com/israelclucena/ng-m3/commit/0becedb))
- **sprint-012:** add PropertyFilter sidebar, FavouritesService, and wire into features page ([733834f](https://github.com/israelclucena/ng-m3/commit/733834f))
- **sprint-011:** add PropertyDetail component, PropertyResourceService, and Sprint 011 planning doc ([6904a9c](https://github.com/israelclucena/ng-m3/commit/6904a9c))
- **sprint-010:** add PropertyCard component and LisboaRent property listing page ([0831925](https://github.com/israelclucena/ng-m3/commit/0831925))
- **mf:** activate Module Federation — shell + remote-properties ([cbb8ddd](https://github.com/israelclucena/ng-m3/commit/cbb8ddd))

### ❤️ Thank You

- Israel Lucena @israelclucena

</details>
