# ng-m3

[![npm](https://img.shields.io/npm/v/ng-m3.svg)](https://www.npmjs.com/package/ng-m3)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Angular](https://img.shields.io/badge/Angular-17%2B-red.svg)](https://angular.dev)
[![Material 3](https://img.shields.io/badge/Material%203-Design%20Tokens-purple.svg)](https://m3.material.io)

**Israel UI** — A comprehensive Angular component library built on Material Design 3 (M3) tokens. Standalone components, Angular Signals only, zero NgModule.

> 🇧🇷 Prefere português? Veja o guia **"Comece em 5 minutos"** em
> [`docs/comece-em-5-minutos.md`](https://github.com/israelclucena/ng-m3/blob/main/docs/comece-em-5-minutos.md)
> no repositório — cobre os mesmos passos (instalar, tema, componente, entry point `/map`).

---

## 🆕 Novidades (`0.2.0`)

- **Chip:** `iu-chip-set` agrupa os chips nativos como o `md-chip-set`
  espera — navegação por setas `←`/`→` e `Tab` único para o grupo. Seleção
  de filter chip por clique e por teclado (`Enter`/`Espaço`) agora dispara
  `selectedChange` de verdade.
- **Input:** `iu-input` ganha `focus()` para mover o foco programaticamente
  (ex.: ao 1º campo inválido num submit).
- **Empty state:** contraste do botão de ação corrigido no tema escuro.
- **Docs:** guia de tema (claro/escuro, cor da marca, preferência do
  sistema) no README.

Histórico completo em [`CHANGELOG.md`](https://github.com/israelclucena/ng-m3/blob/main/libs/core/CHANGELOG.md).

---

## 📸 Demo

The 6 most-used components (`iu-button`, `iu-select`, `iu-card`, `iu-list`, `iu-chip`,
`iu-input`) on a single page, code shown next to each live example — light and dark theme:

| Light | Dark |
|---|---|
| ![Light theme showcase](https://raw.githubusercontent.com/israelclucena/ng-m3/main/docs/screenshots/readme-demo-claro.png) | ![Dark theme showcase](https://raw.githubusercontent.com/israelclucena/ng-m3/main/docs/screenshots/readme-demo-escuro.png) |

Live showcase in `apps/demo` (route `/readme-demo`); the screenshots don't ship inside
the published package (they live in `docs/screenshots/`, outside `libs/core/`) — only
the GitHub URL is referenced here, to avoid inflating the `npm pack` tarball.

---

## 📦 Installation

```bash
npm install ng-m3 @material/web
```

> Requires Angular 17+ and a project configured with M3 CSS design tokens (`--md-sys-*` variables).
> `@material/web` is an optional peer dependency in `package.json` (so projects that only need
> the TypeScript types aren't forced to install it), but it is **required at build time** for
> every component that renders real M3 web components — install it alongside `ng-m3`.

---

## 🧩 Components

### Sprint 001 — Foundation
| Component | Description |
|-----------|-------------|
| 🔘 `ButtonComponent` | M3-compliant button with primary, secondary, outlined, elevated, text, danger, selected, and ghost variants |
| 📝 `InputComponent` | Text input with M3 styling and validation states |
| 🃏 `CardComponent` | Surface card with elevation support |
| 💬 `DialogComponent` | Modal dialog with M3 motion |
| 🏷️ `ChipComponent` | Assist, filter, input, and suggestion chips |
| ➖ `DividerComponent` | Horizontal/vertical divider with optional inset |

### Sprint 002 — Selection & Actions
| Component | Description |
|-----------|-------------|
| ☑️ `CheckboxComponent` | M3 checkbox with indeterminate state |
| 🔵 `RadioComponent` | Radio button group |
| 🔄 `SwitchComponent` | Toggle switch |
| 🔲 `IconButtonComponent` | Icon-only button (standard, filled, outlined, tonal) |
| ⭕ `FabComponent` | Floating action button (small, regular, large, extended) |
| ⏳ `ProgressComponent` | Linear and circular progress indicators |
| 📋 `SelectComponent` | Dropdown select with M3 styling |
| 📜 `MenuComponent` | Context menu and dropdown menu |
| 📄 `ListComponent` + `ListItemComponent` | List with leading/trailing content |
| 📑 `TabsComponent` | Primary and secondary tabs |
| 🎚️ `SliderComponent` | Continuous and discrete sliders |
| 🔝 `TopAppBarComponent` | Small, medium, large, and center-aligned top app bars |
| 🚂 `NavRailComponent` | Navigation rail for medium/large screens |
| 🔴 `BadgeComponent` | Notification badge (dot, small, large) |
| 🍞 `SnackbarComponent` + `SnackbarService` | Toast notifications |
| 💡 `TooltipDirective` | Rich and plain tooltips |
| 📋 `BottomSheetComponent` | Modal bottom sheet |
| 🗂️ `NavDrawerComponent` | Navigation drawer (modal and standard) |

### Sprint 002 — Utilities
| Component | Description |
|-----------|-------------|
| 🌊 `ElevationComponent` | M3 elevation surface |
| 💧 `RippleComponent` | Material ripple effect |
| 🎯 `FocusRingComponent` | Accessibility focus ring |

### Sprint 003 — Cards & Notifications
| Component | Description |
|-----------|-------------|
| 📊 `StatCardComponent` | KPI/metric card with trend indicator |
| 👤 `ProfileCardComponent` | User profile card with avatar and actions |
| ⚡ `ActionCardComponent` | Card with primary action button |
| 🔔 `NotificationService` + `NotificationContainerComponent` | In-app notification system |
| 🎨 `ThemeService` | Dynamic M3 theme switching (light/dark/custom) |

### Sprint 004 — Data & Search
| Component | Description |
|-----------|-------------|
| 📊 `DataTableComponent` | Sortable, paginated data table with M3 styling |
| 🔍 `SearchComponent` | Search with autocomplete suggestions |
| 🗳️ `EmptyStateComponent` | Empty state illustration with CTA |
| ⌨️ `KeyboardShortcutService` + `ShortcutHelpOverlayComponent` | Global keyboard shortcut manager |

### Sprint 005 — Charts & Export
| Component | Description |
|-----------|-------------|
| 📈 `BarChartComponent` | Pure SVG bar chart, no external deps |
| 📉 `LineChartComponent` | Pure SVG line/area chart |
| 🥧 `DonutChartComponent` | Pure SVG donut chart |
| 📤 `ExportService` + `ExportToolbarComponent` | CSV/PDF export utilities |
| 🎙️ `VoiceCommandService` + `VoiceWidgetComponent` | Web Speech API integration |

### Sprint 006 — Forms
| Component | Description |
|-----------|-------------|
| 🏗️ `FormBuilderComponent` | Dynamic form from JSON schema |

### Sprint 007 — Advanced Inputs
| Component | Description |
|-----------|-------------|
| 🧑 `AvatarComponent` | User avatar (image, initials, icon) |
| 🏷️ `TagInputComponent` | Multi-value tag/chip input |
| 🪜 `StepperComponent` | Horizontal/vertical stepper |
| 🕐 `TimelineComponent` | Vertical timeline with events |
| 📅 `DatePickerComponent` | M3 date picker with calendar |
| 🎨 `ColorPickerComponent` | Color selection with M3 palette |

### Sprint 008 — Data Management
| Component | Description |
|-----------|-------------|
| 📊 `DataTableV2Component` | Enhanced data table with virtual scroll and inline edit |
| 📦 `WidgetContainerComponent` | Resizable/draggable dashboard widget |

### Sprint 009 — Resources
| Component | Description |
|-----------|-------------|
| 📋 `ResourceDataTableComponent` | CRUD data table with API integration |
| 🔽 `FilterBarComponent` | Multi-filter bar for data tables |

---

## 🚀 Quick Start

### 1. Import a component

<!-- readme-example:id=quick-start-component -->
```typescript
import { Component } from '@angular/core';
import { ButtonComponent, CardComponent, DataTableComponent } from 'ng-m3';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [ButtonComponent, CardComponent, DataTableComponent],
  template: `
    <iu-card>
      <h2>Welcome to Israel UI</h2>

      <iu-button variant="primary" (clicked)="onAction()">
        Get Started
      </iu-button>

      <iu-button variant="outlined">
        Learn More
      </iu-button>
    </iu-card>
  `
})
export class ExampleComponent {
  onAction() {
    console.log('Action!');
  }
}
```

### 2. DataTable example

<!-- readme-example:id=quick-start-datatable -->
```typescript
import { DataTableComponent, DataTableColumn } from 'ng-m3';

interface User {
  id: number;
  name: string;
  email: string;
}

@Component({
  standalone: true,
  imports: [DataTableComponent],
  template: `
    <iu-data-table
      [data]="users"
      [columns]="columns"
      [pageSize]="10"
    />
  `
})
export class UsersComponent {
  users: User[] = [
    { id: 1, name: 'Israel Lucena', email: 'israel@example.com' },
    { id: 2, name: 'Jane Doe', email: 'jane@example.com' },
  ];

  columns: DataTableColumn<User>[] = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email' },
  ];
}
```

### 3. Named imports

<!-- readme-example:id=quick-start-named-imports -->
```typescript
import {
  ButtonComponent,
  CardComponent,
  DataTableComponent,
  SearchComponent,
  ThemeService,
  SnackbarService,
} from 'ng-m3';
```

---

## 🗺️ Secondary entry point: `ng-m3/map`

`PropertyMapComponent` lives in a secondary entry point, `ng-m3/map`,
so projects that don't use the map never pull in `leaflet` (an optional peer
dependency, isolated in its own lazy chunk):

```typescript
import { PropertyMapComponent } from 'ng-m3/map';
```

```bash
npm install leaflet   # only needed if you import from 'ng-m3/map'
```

See the full step-by-step (step 4, "Entry point `/map`") in [`docs/comece-em-5-minutos.md`](https://github.com/israelclucena/ng-m3/blob/main/docs/comece-em-5-minutos.md) and the entry's own note in [`CHANGELOG.md`](https://github.com/israelclucena/ng-m3/blob/main/libs/core/CHANGELOG.md).

---

## 🎨 M3 Design Tokens

This library uses CSS custom properties from Material Design 3. Add the token stylesheet to your `angular.json` or `styles.scss`:

```scss
// styles.scss
@import '@material/material-color-utilities';

// Or use pre-built M3 tokens:
:root {
  --md-sys-color-primary: #6750A4;
  --md-sys-color-on-primary: #FFFFFF;
  --md-sys-color-surface: #FFFBFE;
  /* ... full M3 token set */
}
```

### 🌗 Theme: dark mode, brand color, system preference

`ThemeService` (exported from `ng-m3`, `providedIn: 'root'`) switches
light/dark mode and the brand color at runtime, and persists the choice
to `localStorage`. Live, working example with a real toggle:
`apps/demo/src/app/theme-guide` (route `/theme-guide` when you run the
demo app — `npx nx serve demo`).

**1. Turn dark mode on/off**

```typescript
import { Component, inject } from '@angular/core';
import { ThemeService } from 'ng-m3';

@Component({ /* ... */ })
export class MyComponent {
  private theme = inject(ThemeService);

  goDark() {
    this.theme.setMode('dark'); // 'light' | 'dark' | 'system'
  }
}
```

Internally this toggles a `dark-theme` class on `<html>`. The class
itself carries no colors — define the dark values of the tokens you use
under `:root.dark-theme { ... }` in your own `styles.scss` (see
`apps/demo/src/styles.scss` for a complete example reusing the M3
baseline dark palette).

**2. Change the brand color**

Either override the CSS custom properties directly (works with any
mode, no JS required):

```scss
:root {
  --md-sys-color-primary: #1565C0;
  --md-sys-color-on-primary: #FFFFFF;
}
```

...or pick one of the built-in M3 palettes at runtime with
`setPalette(key)` — it writes `--md-sys-color-primary/secondary/tertiary`
onto `<html>` for you:

```typescript
this.theme.setPalette('ocean'); // 'default' | 'ocean' | 'forest' | 'sunset' | 'lisboaRent'
```

**3. Follow the system preference**

`'system'` is the default mode — it reads `prefers-color-scheme` and
reacts live if the OS/browser theme changes, without a reload:

```typescript
this.theme.setMode('system'); // default; no action needed to opt in
```

`theme.mode()`, `theme.isDark()` and `theme.paletteKey()` are signals —
read them anywhere to react to the current theme.

---

## 📋 Requirements

- **Angular 17+** (tested on Angular 21)
- **Angular Signals** (used internally — no RxJS)
- **Standalone components** (no NgModules)
- **M3 CSS tokens** (`--md-sys-*` variables configured in your project)

---

## 📖 Storybook

Explore all components with live examples:

👉 [Open Storybook](/storybook)

---

## 🛠️ Utilities (Sprint 022)

| Utility | Description |
|---------|-------------|
| `debouncedSignal(source, ms)` | Creates a debounced read-only signal — emits only after `ms` ms of inactivity |
| `debouncedSignalWithImmediate(source, ms)` | Leading-edge debounce — first emission is immediate, subsequent ones are debounced |

<!-- readme-example:id=utilities-debounced-signal -->
```ts
import { debouncedSignal } from 'ng-m3';

// In a component or service (injection context required)
readonly rawQuery = signal('');
readonly query = debouncedSignal(this.rawQuery, 300);
readonly results = computed(() => this.search(this.query()));
```

---

## 📝 Changelog

See [`CHANGELOG.md`](https://github.com/israelclucena/ng-m3/blob/main/libs/core/CHANGELOG.md)
for release history, including breaking changes between `0.x` pre-1.0 versions.

---

## 📄 License

MIT © [Israel Lucena](https://github.com/israelclucena)
