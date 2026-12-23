# Comece em 5 minutos — ng-m3

Guia prático: instalar, aplicar o tema M3, usar o primeiro componente e ligar
o entry point secundário `/map`. Cada bloco de código abaixo é **exatamente**
o que o eval (`coding/ng-m3-audits/comece-em-5-minutos/eval.sh`, na árvore
`claude-projects`) extrai e executa — se este guia e o eval divergirem, o
eval fica vermelho.

> **Honestidade do estado atual:** `ng-m3` ainda **não** está
> publicado no npm (ver `PUBLISH_CHECKLIST.md`). Os passos abaixo usam o
> pacote gerado localmente (`npm pack`) e instalado por caminho de arquivo —
> é o mesmo pacote que subiria ao registry, só que instalado sem passar pelo
> registry.

## Passo 1 — Instalar

### 1a. Gerar o pacote local (dentro do checkout do `ng-m3`)

<!-- quickstart:id=passo-1a-gerar-pacote lang=bash cwd=repo -->
```bash
npx nx run core:build-publishable
cd dist/libs/core
npm pack
cd -
```

### 1b. Criar um projeto Angular novo e instalar o pacote

<!-- quickstart:id=passo-1b-criar-projeto lang=bash cwd=app-parent -->
```bash
npx --yes @angular/cli@22 new quickstart-app --standalone --style=scss --routing=false --skip-git --package-manager=npm --defaults
cd quickstart-app
npm install <CAMINHO-DO-TARBALL> @material/web
```

`@material/web` é peer dependency (opcional, mas necessária — os componentes
M3 reais vêm dela). `leaflet` só entra no Passo 4, quando o `/map` é usado.

## Passo 2 — Tema

Os componentes já têm cores M3 de fallback embutidas (funcionam sem este
passo), mas para aplicar a sua própria paleta M3, sobrescreva os tokens CSS
em `src/styles.scss`:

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

`ButtonComponent`, `ChipComponent`/`ChipSetComponent` e `InputComponent`
também têm entry point próprio (`ng-m3/button`, `ng-m3/chip`, `ng-m3/input`),
igual ao `/map` acima: quem importa só o botão registra apenas os elementos
`@material/web` que o botão usa, não os ~60 da biblioteca inteira. O import
pelo entry point principal (Passo 3) continua funcionando sem mudar nada.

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
