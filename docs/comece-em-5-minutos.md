# Comece em 5 minutos — ng-m3

Guia prático: instalar, aplicar o tema M3, usar o primeiro componente e ligar o
ponto de entrada `/map`. Requer Angular 22.

## Passo 1 — Instalar

### 1a. Criar o projeto e instalar o pacote

<!-- quickstart:id=passo-1b-criar-projeto lang=bash cwd=app-parent -->
```bash
npx --yes @angular/cli@22 new quickstart-app --standalone --style=scss --routing=false --skip-git --package-manager=npm --defaults
cd quickstart-app
npm install ng-m3 @material/web
```

`@material/web` é peer dependency: os elementos M3 reais vêm dela. `leaflet` só
entra no Passo 4, quando o `/map` é usado.

### 1b. Carregar a fonte dos ícones

Os ícones usam a fonte **Material Symbols**, que o pacote não inclui. Sem ela,
aparece o nome do ícone em texto (`home`, `check_circle`). Adicione ao `<head>`
de `src/index.html`:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined">
```

## Passo 2 — Tema

Os componentes deste guia têm cores M3 de reserva e funcionam sem este passo.
Alguns outros (gráficos, menu, form builder) precisam dos tokens definidos. Para
aplicar a sua paleta, declare os tokens CSS em `src/styles.scss`:

<!-- quickstart:id=passo-2-tema lang=scss file=src/styles.scss -->
```scss
:root {
  --md-sys-color-primary: #6750A4;
  --md-sys-color-on-primary: #FFFFFF;
  --md-sys-color-surface: #FFFBFE;
  --md-sys-color-on-surface: #1D1B20;
}
```

## Passo 3 — Primeiro componente

Três componentes do entry point principal: `iu-card`, `iu-input`, `iu-button`.

<!-- quickstart:id=passo-3-componente-ts lang=typescript file=src/app/app.ts -->
```typescript
import { Component, signal } from '@angular/core';
import { ButtonComponent, CardComponent, InputComponent } from 'ng-m3';

@Component({
  imports: [ButtonComponent, CardComponent, InputComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('quickstart-app');
  protected readonly name = signal('');
}
```

<!-- quickstart:id=passo-3-componente-html lang=html file=src/app/app.html -->
```html
<main>
  <iu-card variant="elevated">
    <h1>{{ title() }}</h1>
    <iu-input label="O seu nome" placeholder="Digite aqui" [(value)]="name" />
    <iu-button variant="primary" [label]="'Confirmar ' + (name() || '...')" />
  </iu-card>
</main>
```

## Passo 4 — Entry point `/map`

`PropertyMapComponent` vive num entry point secundário,
`ng-m3/map`, para isolar a dependência pesada (`leaflet`) de
quem só usa `iu-button`/`iu-card`/`iu-input`. Importar de `/map` troca os
ficheiros do Passo 3 por esta versão, que acrescenta `<iu-property-map>`:

<!-- quickstart:id=passo-4-mapa-ts lang=typescript file=src/app/app.ts -->
```typescript
import { Component, signal } from '@angular/core';
import { ButtonComponent, CardComponent, InputComponent } from 'ng-m3';
import { PropertyMapComponent } from 'ng-m3/map';

@Component({
  imports: [ButtonComponent, CardComponent, InputComponent, PropertyMapComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('quickstart-app');
  protected readonly name = signal('');
}
```

<!-- quickstart:id=passo-4-mapa-html lang=html file=src/app/app.html -->
```html
<main>
  <iu-card variant="elevated">
    <h1>{{ title() }}</h1>
    <iu-input label="O seu nome" placeholder="Digite aqui" [(value)]="name" />
    <iu-button variant="primary" [label]="'Confirmar ' + (name() || '...')" />
  </iu-card>
  <iu-property-map />
</main>
```

`leaflet` é peer dependency opcional — só precisa dela quem de facto importa
`/map`:

<!-- quickstart:id=passo-4-instalar-leaflet lang=bash cwd=app -->
```bash
npm install leaflet
```

## Passo 4b — Importar só um componente

`ButtonComponent`, `ChipComponent`/`ChipSetComponent` e `InputComponent` têm
ponto de entrada próprio (`ng-m3/button`, `ng-m3/chip`, `ng-m3/input`): cada um
registra só os elementos `@material/web` que usa, não os 41 da biblioteca.

> Ainda não está na versão do npm (`0.1.1`). Até a próxima publicação, use o
> import principal do Passo 3.

```typescript
import { ButtonComponent } from 'ng-m3/button';
```

## Passo 5 — Build

<!-- quickstart:id=passo-5-build lang=bash cwd=app -->
```bash
npx ng build
```

Build de produção limpo (`exit 0`); `leaflet` fica isolado num *lazy chunk*
próprio — não entra no bundle inicial de quem não usa o mapa.

## Testar a versão do repositório

Para usar o que ainda não foi publicado, gere o pacote na raiz do checkout do
`ng-m3` e instale o `.tgz` que ele cria em `dist/libs/core`:

<!-- quickstart:id=passo-1a-gerar-pacote lang=bash cwd=repo -->
```bash
npx nx run core:build-publishable
cd dist/libs/core
npm pack
cd -
```
