[![CI](https://github.com/israelclucena/ng-m3/actions/workflows/ci.yml/badge.svg)](https://github.com/israelclucena/ng-m3/actions/workflows/ci.yml)
[![Demo + Storybook](https://github.com/israelclucena/ng-m3/actions/workflows/pages.yml/badge.svg)](https://israelclucena.github.io/ng-m3/storybook/)
[![npm](https://img.shields.io/npm/v/ng-m3.svg)](https://www.npmjs.com/package/ng-m3)

<p align="center">
  <img src="https://fonts.gstatic.com/s/i/short-term/release/materialsymbolsoutlined/design_services/default/48px.svg" alt="israel-ui logo" width="64" height="64">
</p>

<h1 align="center">ng-m3</h1>

<p align="center">
  <strong>Angular Design System · Material Design 3 · @material/web</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/angular-20-DD0031?logo=angular" alt="Angular 20">
  <img src="https://img.shields.io/badge/material_design-3-6750A4?logo=materialdesign" alt="Material Design 3">
  <img src="https://img.shields.io/badge/nx-monorepo-143055?logo=nx" alt="Nx Monorepo">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="MIT License">
  <img src="https://img.shields.io/badge/components-20+-blue" alt="20+ components">
</p>

<p align="center">
  <a href="https://israelclucena.github.io/ng-m3/"><strong>🔗 Live demo</strong></a>
</p>

---

## ✨ Overview

**ng-m3** is a professional Angular design system built on top of [Material Design 3](https://m3.material.io/) and Google's [`@material/web`](https://github.com/nickmccurdy/material-web) web components. It provides 20+ production-ready components with full Signal-based APIs, Storybook documentation, and M3 token theming.

## 🖥️ Demo — comece pela página inicial

Quem abre a [demo](https://israelclucena.github.io/ng-m3/) cai direto na página
inicial: o que é a lib, o comando de instalação (copiável com 1 clique) e
cartões pros 5 exemplos completos + a vitrine de componentes.

```bash
npm install ng-m3 @material/web
```

♿ Acessível — 0 violações axe graves (claro + escuro) · 🌓 Tema claro e escuro

Conferido automaticamente em **todas as rotas da demo** (tirada do router, não lista à mão), nos 2 temas e em 360px/1280px: 0 violação axe séria/crítica, sem rolagem horizontal, 1 só `<h1>`, foco visível no 1º Tab — `tools/eval-a11y-todas-as-rotas.mjs`, bloqueante no CI.

| Exemplo | Claro | Escuro |
|---|---|---|
| [`/exemplo-cadastro`](https://israelclucena.github.io/ng-m3/exemplo-cadastro/) — formulário completo (texto, select, chips, checkbox) validado com o Signal Forms oficial | ![exemplo-cadastro claro](docs/screenshots/exemplo-cadastro-claro.png) | ![exemplo-cadastro escuro](docs/screenshots/exemplo-cadastro-escuro.png) |
| [`/exemplo-lista`](https://israelclucena.github.io/ng-m3/exemplo-lista/) — busca, chips de filtro e os 4 estados (carregando, com dados, vazio, erro) | ![exemplo-lista claro](docs/screenshots/exemplo-lista-claro.png) | ![exemplo-lista escuro](docs/screenshots/exemplo-lista-escuro.png) |
| [`/exemplo-painel`](https://israelclucena.github.io/ng-m3/exemplo-painel/) — navegação lateral (vira barra no celular), abas e cartões de indicador | ![exemplo-painel claro](docs/screenshots/exemplo-painel-claro.png) | ![exemplo-painel escuro](docs/screenshots/exemplo-painel-escuro.png) |
| [`/exemplo-configuracoes`](https://israelclucena.github.io/ng-m3/exemplo-configuracoes/) — interruptor, grupo de opções, seletor, controle deslizante e campo de texto, com salvar/descartar | ![exemplo-configuracoes claro](docs/screenshots/exemplo-configuracoes-claro.png) | ![exemplo-configuracoes escuro](docs/screenshots/exemplo-configuracoes-escuro.png) |
| [`/exemplo-formulario-etapas`](https://israelclucena.github.io/ng-m3/exemplo-formulario-etapas/) — assistente em 3 etapas (dados pessoais, endereço, revisão) com validação por etapa e envio simulado | ![exemplo-formulario-etapas claro](docs/screenshots/exemplo-formulario-etapas-claro.png) | ![exemplo-formulario-etapas escuro](docs/screenshots/exemplo-formulario-etapas-escuro.png) |

E a [`/showcase`](https://israelclucena.github.io/ng-m3/showcase/) — os
componentes mais prontos da lib, um por um, com código copiável e selo de
teste/axe. Repositório: [`github.com/israelclucena/ng-m3`](https://github.com/israelclucena/ng-m3)
· Pacote: [`npmjs.com/package/ng-m3`](https://www.npmjs.com/package/ng-m3).

## 🏆 Portfolio — deep-module `card`

The design system's headline case study: **one component, four kinds, real behaviour.**
Instead of four sibling components (`card`, `action-card`, `profile-card`, `stat-card`), the
system exposes a single `<iu-card>` whose public interface *shrinks* while its behaviour *grows* —
`variant` (elevated · filled · outlined) × `kind` (plain · action · profile · stat), plus real
states carried by the component itself: loading (skeleton + `aria-busy`), error (retry, `role=alert`),
empty, selectable (`aria-pressed`, keyboard), media (aspect-ratio + broken-image fallback) and density.

A dedicated showcase route — **`/card-showcase`** in the dashboard app — renders the full matrix and
every state on one screen:

| Desktop | Mobile |
|---|---|
| ![card showcase — desktop](docs/portfolio/card-showcase-desktop.png) | <img src="docs/portfolio/card-showcase-mobile.png" alt="card showcase — mobile" width="220"> |

> Interface encolhe, comportamento cresce — medido, não afirmado. See the module measurements in
> `tools/ng-m3-medir-modulo.mjs` (exports, inputs/outputs, branches, `it()` count, e2e scenarios).

## 🏆 Portfolio — deep-module `payment`

The same recipe applied to a **more sensitive** surface: one `<iu-payment>` that owns the whole
payment lifecycle as an explicit state machine — `intent` (checkout · deposit · refund) × the real
states no sibling ever modelled: idle, validating, ready, processing, success, error (retry,
`role=alert`), and the terminal drops (cancelled, expired) — all with `aria-live` announcements,
amount/currency validation, idempotency keys and timeouts. Signals only, M3 tokens.

A dedicated showcase route — **`/payment-showcase`** in the dashboard app — drives the live machine,
lines up the three intents and seeds every lifecycle state on one screen:

| Desktop | Mobile |
|---|---|
| ![payment showcase — desktop](docs/portfolio/payment-showcase-desktop.png) | <img src="docs/portfolio/payment-showcase-mobile.png" alt="payment showcase — mobile" width="220"> |

**Four `kind`s, one component.** Onda 9b (NG-06) folded the former sibling components into `<iu-payment>`
as `kind`s (`flow` · `receipt` · `confirmation` · `summary`), so the barrel shrinks while the behaviour
grows. The `summary` kind is the checkout collection form (was `iu-payment-summary-card`) and, unlike the
presentational kinds, it *drives the real lifecycle machine* on confirm:

| `kind="summary"` — desktop | Mobile |
|---|---|
| <img src="docs/portfolio/payment-summary-desktop.png" alt="payment summary kind — desktop" width="380"> | <img src="docs/portfolio/payment-summary-mobile.png" alt="payment summary kind — mobile" width="220"> |

> 🔒 **Test-mode only.** The money-move seam is an inert stub — no keys, no network, no real charge.
> Production adoption is gated behind the `PAYMENT_V2` flag (OFF); the showcase rides its own
> `PAYMENT_SHOWCASE` flag so the proof is visible without touching real payments.

## 📦 Components

### 🎯 Actions
| Component | Description | Status |
|-----------|-------------|--------|
| `iu-button` | Elevated, filled, tonal, outlined, text | ✅ |
| `iu-icon-button` | Standard, filled, tonal, outlined | ✅ |
| `iu-fab` | FAB & small/large extended variants | ✅ |

### 📝 Inputs & Selection
| Component | Description | Status |
|-----------|-------------|--------|
| `iu-input` | Text, email, password, search | ✅ |
| `iu-checkbox` | Checkbox with indeterminate | ✅ |
| `iu-radio` | Radio button groups | ✅ |
| `iu-switch` | Toggle switch | ✅ |
| `iu-select` | Dropdown select | ✅ |
| `iu-slider` | Continuous & discrete slider | ✅ |
| `iu-chip` | Assist, filter, input, suggestion | ✅ |

### 🧩 Signal Forms — `[formField]`

`iu-input`, `iu-select`, `iu-checkbox`, `iu-switch` e `iu-slider` implementam
o contrato oficial do Angular 22 Signal Forms (`FormValueControl`/
`FormCheckboxControl` — `value`/`checked` como `model()`), então
`[formField]="f.campo"` liga valor, `disabled`, `touched`, `invalid` e a
1ª mensagem de erro sem nenhuma fiação manual. `iu-radio` sozinho continua
sem o contrato direto (seu `value` já é a opção estática, não o valor do
campo); agrupe opções em `iu-radio-group`, que implementa o contrato no
nível do grupo:

```html
<iu-radio-group [formField]="f.cor" ariaLabel="Cor">
  <iu-radio value="red" label="Vermelho"></iu-radio>
  <iu-radio value="blue" label="Azul"></iu-radio>
</iu-radio-group>
```

`disabled`/`min`/`max`/`minLength`/etc. não podem ser bindings no mesmo nó
que tem `[formField]` (erro `NG8022`) — declare-os no `schema` do `form()`
(ex.: `min(path.volume, 0)`), não no template; o `FormField` já repassa
esse valor ao input correspondente do componente.

Veja `/exemplo-cadastro`, `/exemplo-formulario-etapas` e
`/exemplo-configuracoes` (os 5 controles com `[formField]`: select,
checkbox, switch, radio-group e slider) e os testes de integração em
`libs/core/src/lib/components/signal-forms-outros-controles.form-field.spec.ts`.

### 📐 Layout & Structure
| Component | Description | Status |
|-----------|-------------|--------|
| `iu-card` | Elevated, filled, outlined | ✅ |
| `iu-divider` | Horizontal & vertical | ✅ |
| `iu-dialog` | Basic, full-screen, confirmation | ✅ |
| `iu-list` | Lists & list items | ✅ |
| `iu-menu` | Menu & menu items | ✅ |
| `iu-tabs` | Primary & secondary tabs | ✅ |

### 💫 Feedback
| Component | Description | Status |
|-----------|-------------|--------|
| `iu-progress` | Linear & circular progress | ✅ |

### 🔧 Utilities
| Component | Description | Status |
|-----------|-------------|--------|
| `iu-elevation` | M3 elevation surface tints | ✅ |
| `iu-ripple` | Touch ripple effect | ✅ |
| `iu-focus-ring` | Keyboard focus indicator | ✅ |

### 🪞 Vitrine `/showcase` — tabela gerada

Os 11 componentes servidos ao vivo em **`/showcase`** (`apps/demo`), com 3
selos tirados de dados reais do repo (não digitados à mão): `.spec.ts`
existe (**Teste**), `axe-core` roda sem violação contra a seção do
componente na página servida de verdade (**Acessibilidade**), `.stories.ts`
existe (**Exemplo**). Gerado por
[`tools/gerar-tabela-componentes-readme.mjs`](tools/gerar-tabela-componentes-readme.mjs)
a partir da mesma fonte da vitrine — rode o script para atualizar se algum
selo mudar; `--check` falha se esta tabela ficar desatualizada.

<!-- TABELA-VITRINE:INICIO (gerado por tools/gerar-tabela-componentes-readme.mjs — não editar à mão) -->
| Seletor | Componente | Teste | Acessibilidade | Exemplo |
|---|---|---|---|---|
| `iu-button` | Button | ✅ | ✅ | ✅ |
| `iu-icon-button` | Icon Button | ✅ | ✅ | ✅ |
| `iu-card` | Card | ✅ | ✅ | ✅ |
| `iu-checkbox` | Checkbox | ✅ | ✅ | ✅ |
| `iu-switch` | Switch | ✅ | ✅ | ✅ |
| `iu-input` | Input | ✅ | ✅ | ✅ |
| `iu-select` | Select | ✅ | ✅ | ✅ |
| `iu-tabs` | Tabs | ✅ | ✅ | ✅ |
| `iu-chip` | Chip | ✅ | ✅ | ✅ |
| `iu-list` | List | ✅ | ✅ | ✅ |
| `iu-dialog` | Dialog | ✅ | ✅ | ✅ |
<!-- TABELA-VITRINE:FIM -->

## 🧪 Estável vs Experimental

Esta é a primeira versão publicável (`0.1.0` — ver [`libs/core/CHANGELOG.md`](libs/core/CHANGELOG.md)).
Enquanto o pacote estiver em `0.x`, a API pode mudar sem aviso, mas nem tudo
que o barrel (`src/index.ts`) exporta tem o mesmo nível de maturidade:

- **Estável — a biblioteca M3.** Os componentes da tabela acima (`iu-button`,
  `iu-card`, `iu-input`, `iu-dialog`, `iu-tabs`, etc.) e os dois deep-modules
  de portfólio (`iu-card` kinds, `iu-payment` state machine) são a parte
  genérica do design system: sem dependência do domínio LisboaRent, cobertos
  por spec + story, e o foco real de manutenção.
- **Experimental — módulos de portfólio LisboaRent.** O barrel também exporta
  dezenas de componentes/serviços específicos do app de demonstração
  LisboaRent (reservas, mensagens, calculadoras fiscais PT — IMI/IMT/AIMI/IRS,
  gestão de arrendamento, assinatura eletrónica, etc.). Eles existem e
  funcionam, mas são superfície de um produto de portfólio, não do design
  system — podem ser reestruturados, renomeados ou retirados do barrel sem
  o mesmo cuidado de compatibilidade dado à parte estável.

Se vais consumir este pacote fora do próprio repositório, trata qualquer
coisa fora da tabela "📦 Components" como experimental.

## ✅ Qualidade — suíte de testes da lib

`libs/core` roda **3405 testes** (202 suites), todos verdes — zero falhas,
zero skip. Reproduz com um único comando:

```bash
npx nx test core --skip-nx-cache
```

Lint (`npx nx lint core --skip-nx-cache`): 24 erros / 585 avisos — todos
pré-existentes. Comparado A/B contra o commit-base sem estes patches: 24
erros / 582 avisos (idêntico em erros); os +3 avisos são o mesmo padrão de
estilo (`non-null-assertion`) já usado em ~20 outros arquivos da lib, não
uma categoria nova introduzida aqui.

`npm pack --dry-run` do `dist/libs/core` publicável roda limpo (6 arquivos,
~1.4 MB).

## 🚀 Quick Start

```bash
# Install (ng-m3 + @material/web — peer dependency the components render against)
npm install ng-m3 @material/web

# Import in your Angular component
import { ButtonComponent, CardComponent } from 'ng-m3';

@Component({
  imports: [ButtonComponent, CardComponent],
  template: `
    <iu-card variant="elevated">
      <iu-button variant="primary" label="Click me" />
    </iu-card>
  `,
})
export class MyComponent {}
```

`PropertyMapComponent` mora num entry point secundário — só instala/carrega
`leaflet` quem realmente importa o mapa:

```ts
import { PropertyMapComponent } from 'ng-m3/map';
```

`ButtonComponent`, `ChipComponent`/`ChipSetComponent` e `InputComponent`
também têm entry point próprio (`ng-m3/button`, `ng-m3/chip`, `ng-m3/input`):
quem importa só o botão registra apenas os elementos `@material/web` do
botão, não os ~60 da biblioteca inteira. O import por `ng-m3` continua
funcionando (reexporta dali), mas o entry point específico dá o bundle menor:

```ts
import { ButtonComponent } from 'ng-m3/button';
import { ChipComponent, ChipSetComponent } from 'ng-m3/chip';
import { InputComponent } from 'ng-m3/input';
```

Guia passo a passo testado de ponta a ponta (instalar, tema, primeiro
componente, entry point `/map`): [`docs/comece-em-5-minutos.md`](./docs/comece-em-5-minutos.md).

App de exemplo mínimo, standalone, copiável (um formulário com `iu-input` +
`iu-checkbox` + `iu-button`, que instala `ng-m3` direto do registro npm via
`npm install`, sem depender do workspace Nx): [`examples/formulario-minimo`](./examples/formulario-minimo).

## 📖 Storybook

Publicado em <https://israelclucena.github.io/ng-m3/storybook/> (a demo fica na raiz do mesmo site).

```bash
# Run Storybook locally
npx nx storybook core

# Build static Storybook
npx nx build-storybook core
```

## 🏗️ Tech Stack

- **Angular 20** — Standalone components, Signals API
- **Nx** — Monorepo tooling, build caching, task orchestration
- **@material/web** — Google's official Material Design 3 web components
- **Storybook 8** — Component documentation & visual testing
- **TypeScript 5.8** — Strict mode, latest features

## 🎨 Theming

All components use M3 design tokens. Customise via CSS custom properties:

```css
:root {
  --md-sys-color-primary: #6750A4;
  --md-sys-color-on-primary: #FFFFFF;
  --md-sys-color-surface: #FFFBFE;
  /* ... full M3 token palette */
}
```

Dark mode and a runtime brand-color picker are one injectable away —
`ThemeService.setMode('light' | 'dark' | 'system')` and
`ThemeService.setPalette(key)`, both reactive signals, both persisted to
`localStorage`. Full guide + working toggle: `npx nx serve demo`, then
open `/theme-guide` (`apps/demo/src/app/theme-guide`); API details in
[`libs/core/README.md`](./libs/core/README.md) (section "Theme: dark mode, brand color, system preference").

## 📁 Project Structure

```
israel-ui/
├── apps/
│   └── demo/              # Demo Angular app
├── libs/
│   └── core/              # ng-m3 library
│       └── src/lib/
│           ├── components/ # All UI components
│           ├── core/       # Core module & config
│           ├── material/   # @material/web imports
│           └── tokens/     # M3 theme tokens
├── nx.json
└── package.json
```

## 🤝 Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## 📄 License

MIT © Israel Lucena
