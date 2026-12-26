# ng-m3

[![npm](https://img.shields.io/npm/v/ng-m3.svg)](https://www.npmjs.com/package/ng-m3)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](https://github.com/israelclucena/ng-m3/blob/main/libs/core/LICENSE)
[![Angular](https://img.shields.io/badge/Angular-22-red.svg)](https://angular.dev)
[![Material 3](https://img.shields.io/badge/Material%203-Design%20Tokens-purple.svg)](https://m3.material.io)

Angular component library for Material Design 3. It wraps Google's
[`@material/web`](https://github.com/material-components/material-web) elements in a
signal-based API. Standalone components, no NgModules.

[Live demo](https://israelclucena.github.io/ng-m3/) · [Storybook](https://israelclucena.github.io/ng-m3/storybook/) · [Source](https://github.com/israelclucena/ng-m3)

> 🇧🇷 Prefere português? Veja o guia **"Comece em 5 minutos"** em
> [`docs/comece-em-5-minutos.md`](https://github.com/israelclucena/ng-m3/blob/main/docs/comece-em-5-minutos.md)
> no repositório — cobre os mesmos passos (instalar, tema, componente, entry point `/map`).

---

## 📸 Demo

The 6 most-used components (`iu-button`, `iu-select`, `iu-card`, `iu-list`, `iu-chip`,
`iu-input`) on a single page, code shown next to each live example — light and dark theme:

| Light | Dark |
|---|---|
| ![Light theme showcase](https://raw.githubusercontent.com/israelclucena/ng-m3/main/docs/screenshots/readme-demo-claro.png) | ![Dark theme showcase](https://raw.githubusercontent.com/israelclucena/ng-m3/main/docs/screenshots/readme-demo-escuro.png) |

Open it live: [/readme-demo](https://israelclucena.github.io/ng-m3/readme-demo/).

---

## 📦 Installation

```bash
npm install ng-m3 @material/web
```

> Use it with Angular 22. Version 0.1.1, the one on npm today, still installs on any version
> from 17 up, but only builds on 22. From 0.2.0 (not published yet) npm rejects other versions.
>
> `@material/web` is an optional peer dependency in `package.json` (so projects that only need
> the TypeScript types aren't forced to install it), but it is **required at build time** for
> every component that renders real M3 web components — install it alongside `ng-m3`.

### Icon font

Icons are rendered with the **Material Symbols** font, which the package does not ship.
Without it you will see the icon name as text (`home`, `check_circle`). Add it to the
`<head>` of your `index.html`:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined">
```

---

## 🧩 Components

### Foundation
| Component | Description |
|-----------|-------------|
| 🔘 `ButtonComponent` | M3-compliant button with primary, secondary, outlined, elevated, text, danger, selected, and ghost variants |
| 📝 `InputComponent` | Text input with M3 styling and validation states |
| 🃏 `CardComponent` | One card, four kinds (plain, action, profile, stat), with loading, error, empty and selectable states |
| 💬 `DialogComponent` | Modal dialog with M3 motion |
| 🏷️ `ChipComponent` | Assist, filter, input, and suggestion chips |
| ➖ `DividerComponent` | Horizontal divider with optional inset |

### Selection, actions & navigation
| Component | Description |
|-----------|-------------|
| ☑️ `CheckboxComponent` | M3 checkbox with indeterminate state |
| 🔵 `RadioComponent` + `RadioGroupComponent` | Radio options and the group that holds their value (group: not on npm yet) |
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

### Utilities
| Component | Description |
|-----------|-------------|
| 🌊 `ElevationComponent` | M3 elevation surface |
| 💧 `RippleComponent` | Material ripple effect |
| 🎯 `FocusRingComponent` | Accessibility focus ring |

### Notifications & theme
| Component | Description |
|-----------|-------------|
| 🔔 `NotificationService` + `NotificationContainerComponent` | In-app notification system |
| 🎨 `ThemeService` | Light/dark/system mode and brand palettes |

### Data & search
| Component | Description |
|-----------|-------------|
| 📊 `DataTableComponent` | Data table: sorting, pagination, row selection, loading and empty states, cards below 600px ([usage](#data-table)) |
| 🔍 `SearchComponent` | Search with autocomplete suggestions |
| 🗳️ `EmptyStateComponent` | Empty state illustration with CTA |
| ⌨️ `KeyboardShortcutService` + `ShortcutHelpOverlayComponent` | Global keyboard shortcut manager |

### Charts & export
| Component | Description |
|-----------|-------------|
| 📈 `BarChartComponent` | Pure SVG bar chart, no external deps |
| 📉 `LineChartComponent` | Pure SVG line/area chart |
| 🥧 `DonutChartComponent` | Pure SVG donut chart |
| 📤 `ExportService` + `ExportToolbarComponent` | Export helpers built on browser APIs |
| 🎙️ `VoiceCommandService` + `VoiceWidgetComponent` | Web Speech API integration |

### Forms
| Component | Description |
|-----------|-------------|
| 🏗️ `FormBuilderComponent` | Dynamic form from an array of field definitions |

#### Form controls

The six controls implement the Signal Forms contract. Bind `[formField]` and the first error
message shows up once the field is touched and invalid. The message is linked to the inner
control for screen readers, and `focusBoundControl()` moves focus to it. Not on npm yet.
Each control live, with its code and the common mistakes (in Portuguese):
[forms guide](https://israelclucena.github.io/ng-m3/guia-formularios/).

| | `iu-input` | `iu-select` | `iu-checkbox` | `iu-switch` | `iu-slider` | `iu-radio-group` |
|---|---|---|---|---|---|---|
| Value (`model`) | `value: string` | `value: string` | `checked: boolean` | `checked: boolean` | `value: number` | `value: string` |
| `disabled`, `touched`, `invalid`, `errors` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `(touch)`, `focus()` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `ariaLabel` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `label` | ✅ | ✅ | ✅ | ✅ | — | — |
| `errorText`, `supportingText`, `required` | ✅ | ✅ | — | — | — | — |
| Deprecated, still working | `errorMessage` → `errorText`, `hint` → `supportingText` | — | — | `selected` → `checked` | — | — |

- `errorText` wins over the message of the bound field.
- `ariaLabel` falls back to `label` where there is one. `iu-radio-group` also takes `ariaLabelledby`.
- Enter submits the surrounding `<form>` from `iu-input`, `iu-checkbox` and `iu-radio`, as in the
  native controls. In `iu-switch` it toggles and in `iu-select` it opens the list. Using `(entered)`
  for something else? Call `preventDefault()` on its event.
- `iu-slider` with `range` uses `valueStart`/`valueEnd` and can't be bound with `[formField]`.

<!-- readme-example:id=form-controls -->
```typescript
import { Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { CheckboxComponent, InputComponent } from 'ng-m3';

@Component({
  selector: 'app-signup',
  imports: [FormField, InputComponent, CheckboxComponent],
  template: `
    <form (submit)="submit($event)" novalidate>
      <iu-input label="Name" [formField]="f.name" />
      <iu-checkbox label="I accept the terms" [formField]="f.terms" />
      <button type="submit">Send</button>
    </form>
  `,
})
export class SignupComponent {
  readonly model = signal({ name: '', terms: false });
  readonly f = form(this.model, (path) => {
    required(path.name, { message: 'Enter your name' });
    required(path.terms, { message: 'Accept the terms' });
  });

  submit(event: Event) {
    event.preventDefault();
    this.f().markAsTouched();
    this.f().errorSummary()[0]?.fieldTree().focusBoundControl();
  }
}
```

### Advanced inputs
| Component | Description |
|-----------|-------------|
| 🧑 `AvatarComponent` | User avatar (image, initials, icon) |
| 🏷️ `TagInputComponent` | Multi-value tag/chip input |
| 🪜 `StepperComponent` | Steps, linear or free: validation per step, error and optional states, vertical below 600px ([usage](#stepper)) |
| 🕐 `TimelineComponent` | Timeline of events, vertical or horizontal |
| 📅 `DatePickerComponent` | M3 date picker with calendar |
| 🎨 `ColorPickerComponent` | Color selection with optional opacity |

### Data management
| Component | Description |
|-----------|-------------|
| 📊 `DataTableV2Component` | Data table with selection, bulk actions and expandable rows |
| 📦 `WidgetContainerComponent` | Dashboard widget with size presets, collapse, refresh and close |

### Resources
| Component | Description |
|-----------|-------------|
| 📋 `ResourceDataTableComponent` | Data table bound to an Angular `resource()`/`httpResource()`, with loading and error states |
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

      <iu-button variant="primary" label="Get Started" (clicked)="onAction()" />

      <iu-button variant="outlined" label="Learn More" />
    </iu-card>
  `
})
export class ExampleComponent {
  onAction() {
    console.log('Action!');
  }
}
```

Pass the button text through `label`, or put it between the tags.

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

#### Data table

Sorting, pagination and selection run over the rows you pass in `data`; there is no server-side
mode. The bulk action lives in your page and reads `selected`. The entry point `ng-m3/data-table`
registers only the checkbox from `@material/web`; importing from `ng-m3` still works. Selection,
loading, `labels`, templates and the entry point are not on npm yet.

<!-- readme-example:id=data-table-selection -->
```typescript
import { Component, signal } from '@angular/core';
import { DataTableColumn, DataTableComponent } from 'ng-m3/data-table';

interface Order {
  id: number;
  customer: string;
  paid: boolean;
}

@Component({
  selector: 'app-orders',
  imports: [DataTableComponent],
  template: `
    <button type="button" [disabled]="!selected().size" (click)="markAsPaid()">
      Mark {{ selected().size }} as paid
    </button>
    <iu-data-table
      caption="Orders"
      [columns]="columns"
      [data]="orders()"
      [selectable]="true"
      [trackBy]="byId"
      [(selected)]="selected"
    />
  `,
})
export class OrdersComponent {
  readonly columns: DataTableColumn<Order>[] = [
    { key: 'id', label: 'Order', sortable: true, format: (id) => `#${id}` },
    { key: 'customer', label: 'Customer', sortable: true },
    { key: 'paid', label: 'Paid', format: (paid) => (paid ? 'Yes' : 'No') },
  ];
  readonly orders = signal<Order[]>([
    { id: 1, customer: 'Ana', paid: false },
    { id: 2, customer: 'Bruno', paid: false },
  ]);
  readonly selected = signal<ReadonlySet<number>>(new Set());
  readonly byId = (order: Order) => order.id;

  markAsPaid() {
    const ids = this.selected();
    this.orders.update((orders) => orders.map((o) => (ids.has(o.id) ? { ...o, paid: true } : o)));
    this.selected.set(new Set());
  }
}
```

| Need | API |
|---|---|
| Know or set the page | `[(pageIndex)]`, `pageSize`, `[paginated]="false"`, `(pageChange)` |
| Know or set the order | `[(sortState)]`, `(sortChange)` |
| Select rows | `selectable`, `trackBy`, `[(selected)]`: a `Set` of keys, across all pages |
| States | `loading`, `emptyMessage` |
| Change what a cell shows | `format` in the column, or `cellTemplate` (`$implicit` is the row, plus `column` and `text`) |
| Actions per row | `rowActions` (`$implicit` is the row) |
| Translate | `labels`, `emptyMessage`, `filterPlaceholder` |

- Filtering `data` yourself? Set `pageIndex` back to 0.
- `(rowClick)` only answers to the mouse. For keyboard users, put a button in `rowActions`.
- An `iu-menu` inside `rowActions` needs `positioning="popover"`, or the edge of the table cuts it.
- Below 600px each row becomes a card, and sorting moves to a picker above them.

#### Stepper

You declare the steps and project the content of the current one. A linear stepper (the default)
doesn't leave an invalid step going forward: it marks its fields as touched, announces the refusal
and focuses the first invalid one. The entry point `ng-m3/stepper` registers only the buttons from
`@material/web`; importing from `ng-m3` still works. `fields`, `invalid`, `[(activeStep)]`, `labels`
and the entry point are not on npm yet.

<!-- readme-example:id=stepper-form -->
```typescript
import { Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { InputComponent } from 'ng-m3/input';
import { StepperComponent, StepperStep } from 'ng-m3/stepper';

@Component({
  selector: 'app-sign-up',
  imports: [StepperComponent, InputComponent, FormField],
  template: `
    <iu-stepper [steps]="steps" [(activeStep)]="step" (finished)="send()">
      @switch (step()) {
        @case (0) { <iu-input label="Name" [formField]="f.name" /> }
        @case (1) { <iu-input label="City" [formField]="f.city" /> }
        @case (2) { <p>{{ f.name().value() }}, {{ f.city().value() }}</p> }
      }
    </iu-stepper>
  `,
})
export class SignUpComponent {
  readonly step = signal(0);
  readonly sent = signal(false);
  readonly f = form(signal({ name: '', city: '' }), (path) => {
    required(path.name, { message: 'Enter your name' });
    required(path.city, { message: 'Enter your city' });
  });
  readonly steps: StepperStep[] = [
    { label: 'You', fields: [this.f.name] },
    { label: 'Address', fields: [this.f.city] },
    { label: 'Review' },
  ];

  send() {
    this.sent.set(true);
  }
}
```

| Need | API |
|---|---|
| Know or set the step | `[(activeStep)]`, `(stepChange)` |
| Hold the user on an invalid step | `fields` in the step (Signal Forms), or `invalid` without a form |
| React to a refusal | `(refused)`: `index` is the invalid step |
| Any order | `mode="free"`; only finishing requires every step to be valid |
| States | `optional`, `hasError` (visual only), `disabled` on the stepper while sending |
| Your own buttons | `[showControls]="false"`, then call `next()`, `back()`, `goTo(index)`, `finish()` or `reset()` |
| Translate | `labels` |

- Want Enter to advance? Put the stepper inside a `<form>` with your own submit button and call
  `next()` or `finish()` on `(submit)`.
- Without `fields`, focus goes to the first control in the step with `aria-invalid="true"` or that
  the browser itself considers invalid.
- Setting `activeStep` yourself skips validation and doesn't move focus; `goTo(index)` does both.
- Below 600px the steps stack vertically, whatever the `orientation`.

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

This library uses CSS custom properties from Material Design 3. Button, input, card and
most basic components have fallback colors; a few (charts, menu, form builder, export toolbar)
need the tokens defined. Set them in `styles.scss`:

```scss
// styles.scss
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
[/theme-guide](https://israelclucena.github.io/ng-m3/theme-guide/).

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
[`apps/demo/src/styles.scss`](https://github.com/israelclucena/ng-m3/blob/main/apps/demo/src/styles.scss)
for an example reusing the M3 baseline dark palette).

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
and the matching `on-*` text colors (black or white, at least 4.5:1) onto
`<html>` for you. In dark mode it lightens the three colors just enough to
read as text on the M3 dark surfaces (4.5:1), as Material 3 does; the primary
`iu-button` keeps the exact brand color as its fill. On a `*-container` color, use the matching
`on-*-container` for text:

```typescript
this.theme.setPalette('ocean'); // 'default' | 'ocean' | 'forest' | 'sunset' | 'lisboaRent'
```

The initial palette is `lisboaRent` (blue). These inline values win over the same tokens in your
stylesheet. Using your own `primary` for one part of the page? In that same rule, also set
`--iu-brand-primary` and `--iu-on-brand-primary` to `initial`, or in dark mode the primary button
there keeps the palette color.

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

- **Angular 22**
- **`@material/web` 2+**
- **Material Symbols font**, for any component that shows an icon

---

## 📖 Storybook

Explore all components with live examples:

👉 [Open Storybook](https://israelclucena.github.io/ng-m3/storybook/)

---

## 🛠️ Utilities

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
