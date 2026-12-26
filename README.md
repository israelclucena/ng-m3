<h1 align="center">ng-m3</h1>

<p align="center">
  <strong>Angular Design System · Material Design 3 · @material/web</strong>
</p>

<p align="center">
  <a href="https://github.com/israelclucena/ng-m3/actions/workflows/ci.yml"><img src="https://github.com/israelclucena/ng-m3/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://www.npmjs.com/package/ng-m3"><img src="https://img.shields.io/npm/v/ng-m3.svg" alt="Versão no npm"></a>
  <img src="https://img.shields.io/badge/license-MIT-green" alt="Licença MIT">
</p>

<p align="center">
  <a href="https://israelclucena.github.io/ng-m3/"><strong>Demo ao vivo</strong></a> ·
  <a href="https://israelclucena.github.io/ng-m3/showcase/">Componentes com código</a> ·
  <a href="https://israelclucena.github.io/ng-m3/storybook/">Storybook</a>
</p>

<p align="center">
  <a href="https://israelclucena.github.io/ng-m3/exemplo-painel/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/exemplo-painel-escuro.png">
      <img src="docs/screenshots/exemplo-painel-claro.png" alt="Painel de exemplo: navegação lateral, abas, cartões de indicador e lista" width="720">
    </picture>
  </a>
</p>

Biblioteca de componentes Angular que embrulha os web components oficiais do
Google ([`@material/web`](https://github.com/material-components/material-web))
numa API de Signals, com estados, formulários e tema prontos para usar em telas
reais.

**Stack:** Angular 22 · TypeScript 6 · Storybook 10 · Nx 24

Telas completas feitas com a biblioteca:
[cadastro](https://israelclucena.github.io/ng-m3/exemplo-cadastro/) ·
[lista com filtros](https://israelclucena.github.io/ng-m3/exemplo-lista/) ·
[tabela](https://israelclucena.github.io/ng-m3/exemplo-tabela/) ·
[painel](https://israelclucena.github.io/ng-m3/exemplo-painel/) ·
[configurações](https://israelclucena.github.io/ng-m3/exemplo-configuracoes/) ·
[formulário em etapas](https://israelclucena.github.io/ng-m3/exemplo-formulario-etapas/) ·
[tema ao vivo](https://israelclucena.github.io/ng-m3/tema-ao-vivo/)

## Três decisões de arquitetura

**1. Embrulhar o `@material/web`, não reimplementar o Material.**
Forma, ripple e foco vêm dos elementos do Google; a biblioteca cuida da API
Angular, dos estados e da integração com formulários.
O preço: o otimizador de produção do Angular descartava o registro dos
elementos importados só pelo efeito colateral, e os botões viravam texto puro.
Por isso o registro é explícito, em
[`material-web.ts`](libs/core/src/lib/material/material-web.ts).

**2. Falar o contrato de formulários do próprio Angular.**
`iu-input`, `iu-select`, `iu-checkbox`, `iu-switch`, `iu-slider` e
`iu-radio-group` expõem o valor como `model()` e recebem `disabled`, `touched` e
`errors`. É o contrato do Signal Forms, então `[formField]="f.campo"` liga valor,
estado, foco e mensagem de erro sem adaptador nem `ControlValueAccessor`. A
mensagem também chega ao leitor de tela: um
[teste no navegador](tools/eval-contrato-formulario.mjs) confere isso na árvore
de acessibilidade. API dos seis:
[tabela no README do pacote](libs/core/README.md#form-controls). Cada um funcionando, com
código para copiar:
[guia de formulários](https://israelclucena.github.io/ng-m3/guia-formularios/).

**3. Um componente profundo em vez de vários rasos.**
Cartão de ação, de perfil e de indicador já foram três componentes separados.
Hoje são o [`iu-card`](libs/core/src/lib/components/card/card.component.ts) com
`kind`, e carregando, erro, vazio e selecionável vivem dentro dele. Quem usa
aprende uma interface só, e cada estado é corrigido em um lugar.

## Instalar

Requer Angular 22.

```bash
npm install ng-m3 @material/web
```

Os ícones usam a fonte **Material Symbols**, que o pacote não inclui. Sem ela,
aparece o nome do ícone em texto (`home`, `check_circle`). Adicione ao
`<head>` do `index.html`:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined">
```

```ts
import { Component } from '@angular/core';
import { ButtonComponent, CardComponent } from 'ng-m3';

@Component({
  selector: 'app-exemplo',
  imports: [ButtonComponent, CardComponent],
  template: `
    <iu-card title="Olá" subtitle="Primeiro cartão">
      <iu-button label="Continuar" icon="arrow_forward" (clicked)="continuar()" />
    </iu-card>
  `,
})
export class ExemploComponent {
  continuar() {
    console.log('clicou');
  }
}
```

Próximos passos: [guia de 5 minutos](docs/comece-em-5-minutos.md) ·
[app mínimo copiável](examples/formulario-minimo) ·
[tema claro, escuro e cor da marca](https://israelclucena.github.io/ng-m3/theme-guide/) ·
[changelog](libs/core/CHANGELOG.md)

## Componentes

Os 11 da [vitrine](https://israelclucena.github.io/ng-m3/showcase/). A tabela é
gerada: teste = existe spec; acessibilidade = axe sem violação na página
servida; exemplo = existe story. A lista completa está no
[README do pacote](libs/core/README.md#-components).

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

## Estável vs Experimental

- **Estável:** os componentes genéricos de Material Design 3, como os da tabela.
  Ainda em `0.x`: a API pode mudar entre versões.
- **Experimental:** o pacote também exporta módulos de um app de aluguel de
  imóveis usado como laboratório (reservas, pagamentos simulados, calculadoras
  fiscais de Portugal). Podem mudar de nome ou sair.

## Limites conhecidos

- **O npm está atrás do repositório.** A versão publicada é a `0.1.1`; a `0.2.0`
  ainda não saiu. Só existem aqui, por enquanto: o contrato de
  formulário dos seis controles da decisão 2, `iu-radio-group` e os pontos de
  entrada `ng-m3/button`, `ng-m3/chip`, `ng-m3/input`, `ng-m3/data-table` e
  `ng-m3/stepper`.
- **Use com Angular 22.** A `0.1.1` ainda se deixa instalar do 17 em diante, mas
  o build só passa no 22. A partir da `0.2.0` o npm recusa as outras versões.
- **Formulários:** `errorText` e `supportingText` só existem em `iu-input` e
  `iu-select`; nos outros quatro a mensagem vem do campo ligado. `iu-slider` com
  `range` não aceita `[formField]`.
- **Tema escuro:** o `ThemeService` liga a classe `dark-theme`; as cores escuras
  são definidas pelo app ([exemplo](apps/demo/src/styles.scss)).
- **Dependência:** o `@material/web` está em modo de manutenção.
- **Contraste:** o axe confere cada história do Storybook, no claro e no escuro,
  com os tokens base do Material 3. As paletas do `ThemeService` também chegam a
  4,5:1 nas superfícies e no botão principal. No escuro, alguns módulos
  experimentais (painel de administração, vistorias, mensagens, painel do
  inquilino) e o item ativo do `iu-timeline` ficam em 3,45:1. Com cores suas no
  CSS, depende das que você escolher. O axe não mede texto sobre degradê ou imagem.

## Rodar o projeto

```bash
pnpm install
pnpm exec nx serve demo       # demo em http://localhost:4200
pnpm exec nx storybook core   # Storybook em http://localhost:4400
pnpm exec nx test core        # testes da biblioteca
```

```
libs/core/        a biblioteca publicada como ng-m3
apps/demo/        a demo pública
apps/dashboard/   app maior, usado para testar os componentes em conjunto
examples/         app mínimo que instala o pacote pelo npm
```

[Como contribuir](CONTRIBUTING.md) · Licença [MIT](LICENSE) © Israel Lucena
