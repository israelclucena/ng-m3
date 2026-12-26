// GERADO por tools/gerar-codigo-vitrine.mjs — não editar à mão.
// Para regenerar: node tools/gerar-codigo-vitrine.mjs
// Última geração: 2026-12-26T12:56:09.356Z
//
// template/code vêm do próprio apps/demo/src/app/showcase/showcase.html
// (bloco @case que a página realmente compila) — nunca digitados aqui.
// importLine vem do selector: real de cada componente em libs/core.
export interface CodigoVitrine {
  readonly template: string;
  readonly importLine: string;
  readonly code: string;
}

export const SHOWCASE_CODIGO: Readonly<Record<string, CodigoVitrine>> = {
  "button": {
    template: "<iu-button variant=\"primary\" label=\"Primary\"></iu-button>\n<iu-button variant=\"outlined\" label=\"Download\" icon=\"download\"></iu-button>\n<iu-button variant=\"primary\" label=\"Loading\" [loading]=\"true\"></iu-button>",
    importLine: "import { ButtonComponent } from 'ng-m3';",
    code: "import { Component } from '@angular/core';\nimport { ButtonComponent } from 'ng-m3';\n\n@Component({\n  selector: 'app-exemplo-button',\n  imports: [ButtonComponent],\n  template: `\n    <iu-button variant=\"primary\" label=\"Primary\"></iu-button>\n    <iu-button variant=\"outlined\" label=\"Download\" icon=\"download\"></iu-button>\n    <iu-button variant=\"primary\" label=\"Loading\" [loading]=\"true\"></iu-button>\n  `,\n})\nexport class ExemploButtonComponent {}",
  },
  "icon-button": {
    template: "<iu-icon-button icon=\"favorite\" variant=\"filled\" ariaLabel=\"Favoritar\"></iu-icon-button>\n<iu-icon-button icon=\"favorite\" variant=\"tonal\" ariaLabel=\"Favoritar\"></iu-icon-button>\n<iu-icon-button icon=\"delete\" variant=\"standard\" ariaLabel=\"Excluir\" [disabled]=\"true\"></iu-icon-button>",
    importLine: "import { IconButtonComponent } from 'ng-m3';",
    code: "import { Component } from '@angular/core';\nimport { IconButtonComponent } from 'ng-m3';\n\n@Component({\n  selector: 'app-exemplo-icon-button',\n  imports: [IconButtonComponent],\n  template: `\n    <iu-icon-button icon=\"favorite\" variant=\"filled\" ariaLabel=\"Favoritar\"></iu-icon-button>\n    <iu-icon-button icon=\"favorite\" variant=\"tonal\" ariaLabel=\"Favoritar\"></iu-icon-button>\n    <iu-icon-button icon=\"delete\" variant=\"standard\" ariaLabel=\"Excluir\" [disabled]=\"true\"></iu-icon-button>\n  `,\n})\nexport class ExemploIconButtonComponent {}",
  },
  "card": {
    template: "<iu-card variant=\"elevated\" title=\"Elevated Card\" subtitle=\"Default elevation\">\n  <p>Card content goes here.</p>\n</iu-card>",
    importLine: "import { CardComponent } from 'ng-m3';",
    code: "import { Component } from '@angular/core';\nimport { CardComponent } from 'ng-m3';\n\n@Component({\n  selector: 'app-exemplo-card',\n  imports: [CardComponent],\n  template: `\n    <iu-card variant=\"elevated\" title=\"Elevated Card\" subtitle=\"Default elevation\">\n      <p>Card content goes here.</p>\n    </iu-card>\n  `,\n})\nexport class ExemploCardComponent {}",
  },
  "checkbox": {
    template: "<iu-checkbox label=\"Default\"></iu-checkbox>\n<iu-checkbox label=\"Checked\" [checked]=\"true\"></iu-checkbox>\n<iu-checkbox label=\"Indeterminate\" [indeterminate]=\"true\"></iu-checkbox>",
    importLine: "import { CheckboxComponent } from 'ng-m3';",
    code: "import { Component } from '@angular/core';\nimport { CheckboxComponent } from 'ng-m3';\n\n@Component({\n  selector: 'app-exemplo-checkbox',\n  imports: [CheckboxComponent],\n  template: `\n    <iu-checkbox label=\"Default\"></iu-checkbox>\n    <iu-checkbox label=\"Checked\" [checked]=\"true\"></iu-checkbox>\n    <iu-checkbox label=\"Indeterminate\" [indeterminate]=\"true\"></iu-checkbox>\n  `,\n})\nexport class ExemploCheckboxComponent {}",
  },
  "switch": {
    template: "<iu-switch label=\"Off\"></iu-switch>\n<iu-switch label=\"On\" [selected]=\"true\"></iu-switch>\n<iu-switch label=\"With Icons\" [icons]=\"true\"></iu-switch>",
    importLine: "import { SwitchComponent } from 'ng-m3';",
    code: "import { Component } from '@angular/core';\nimport { SwitchComponent } from 'ng-m3';\n\n@Component({\n  selector: 'app-exemplo-switch',\n  imports: [SwitchComponent],\n  template: `\n    <iu-switch label=\"Off\"></iu-switch>\n    <iu-switch label=\"On\" [selected]=\"true\"></iu-switch>\n    <iu-switch label=\"With Icons\" [icons]=\"true\"></iu-switch>\n  `,\n})\nexport class ExemploSwitchComponent {}",
  },
  "input": {
    template: "<iu-input\n  variant=\"outlined\"\n  label=\"Email\"\n  type=\"email\"\n  prefixIcon=\"mail\"\n  placeholder=\"email@example.com\"\n></iu-input>",
    importLine: "import { InputComponent } from 'ng-m3';",
    code: "import { Component } from '@angular/core';\nimport { InputComponent } from 'ng-m3';\n\n@Component({\n  selector: 'app-exemplo-input',\n  imports: [InputComponent],\n  template: `\n    <iu-input\n      variant=\"outlined\"\n      label=\"Email\"\n      type=\"email\"\n      prefixIcon=\"mail\"\n      placeholder=\"email@example.com\"\n    ></iu-input>\n  `,\n})\nexport class ExemploInputComponent {}",
  },
  "select": {
    template: "<iu-select variant=\"outlined\" label=\"Country\">\n  <md-select-option value=\"pt\"><div slot=\"headline\">Portugal</div></md-select-option>\n  <md-select-option value=\"es\"><div slot=\"headline\">Spain</div></md-select-option>\n</iu-select>",
    importLine: "import { SelectComponent } from 'ng-m3';",
    code: "import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';\nimport { SelectComponent } from 'ng-m3';\n\n@Component({\n  selector: 'app-exemplo-select',\n  imports: [SelectComponent],\n  schemas: [CUSTOM_ELEMENTS_SCHEMA], // por causa das tags md-*\n  template: `\n    <iu-select variant=\"outlined\" label=\"Country\">\n      <md-select-option value=\"pt\"><div slot=\"headline\">Portugal</div></md-select-option>\n      <md-select-option value=\"es\"><div slot=\"headline\">Spain</div></md-select-option>\n    </iu-select>\n  `,\n})\nexport class ExemploSelectComponent {}",
  },
  "tabs": {
    template: "<iu-tabs variant=\"primary\">\n  <md-primary-tab>Home</md-primary-tab>\n  <md-primary-tab>Explore</md-primary-tab>\n  <md-primary-tab>Library</md-primary-tab>\n</iu-tabs>",
    importLine: "import { TabsComponent } from 'ng-m3';",
    code: "import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';\nimport { TabsComponent } from 'ng-m3';\n\n@Component({\n  selector: 'app-exemplo-tabs',\n  imports: [TabsComponent],\n  schemas: [CUSTOM_ELEMENTS_SCHEMA], // por causa das tags md-*\n  template: `\n    <iu-tabs variant=\"primary\">\n      <md-primary-tab>Home</md-primary-tab>\n      <md-primary-tab>Explore</md-primary-tab>\n      <md-primary-tab>Library</md-primary-tab>\n    </iu-tabs>\n  `,\n})\nexport class ExemploTabsComponent {}",
  },
  "chip": {
    template: "<iu-chip-set\n  ariaLabel=\"Filtros de dieta\"\n  [items]=\"[\n    { variant: 'assist', label: 'Help' },\n    { variant: 'filter', label: 'Vegetarian', selected: true },\n    { variant: 'input', label: 'John', removable: true }\n  ]\"\n></iu-chip-set>",
    importLine: "import { ChipSetComponent } from 'ng-m3';",
    code: "import { Component } from '@angular/core';\nimport { ChipSetComponent } from 'ng-m3';\n\n@Component({\n  selector: 'app-exemplo-chip',\n  imports: [ChipSetComponent],\n  template: `\n    <iu-chip-set\n      ariaLabel=\"Filtros de dieta\"\n      [items]=\"[\n        { variant: 'assist', label: 'Help' },\n        { variant: 'filter', label: 'Vegetarian', selected: true },\n        { variant: 'input', label: 'John', removable: true }\n      ]\"\n    ></iu-chip-set>\n  `,\n})\nexport class ExemploChipComponent {}",
  },
  "list": {
    template: "<div class=\"list-wrap\">\n  <iu-list>\n    <iu-list-item headline=\"Inbox\" supportingText=\"5 new messages\"></iu-list-item>\n    <iu-list-item headline=\"Drafts\" supportingText=\"2 drafts\"></iu-list-item>\n    <iu-list-item headline=\"Disabled Item\" [disabled]=\"true\"></iu-list-item>\n  </iu-list>\n</div>",
    importLine: "import { ListComponent, ListItemComponent } from 'ng-m3';",
    code: "import { Component } from '@angular/core';\nimport { ListComponent, ListItemComponent } from 'ng-m3';\n\n@Component({\n  selector: 'app-exemplo-list',\n  imports: [ListComponent, ListItemComponent],\n  template: `\n    <div class=\"list-wrap\">\n      <iu-list>\n        <iu-list-item headline=\"Inbox\" supportingText=\"5 new messages\"></iu-list-item>\n        <iu-list-item headline=\"Drafts\" supportingText=\"2 drafts\"></iu-list-item>\n        <iu-list-item headline=\"Disabled Item\" [disabled]=\"true\"></iu-list-item>\n      </iu-list>\n    </div>\n  `,\n})\nexport class ExemploListComponent {}",
  },
  "dialog": {
    template: "<iu-button variant=\"outlined\" label=\"Open Dialog\" (clicked)=\"showDialog.set(true)\"></iu-button>\n<iu-dialog [open]=\"showDialog()\" headline=\"Example Dialog\" (closed)=\"showDialog.set(false)\">\n  <p slot=\"content\">This is a dialog with some content.</p>\n  <div slot=\"actions\">\n    <iu-button variant=\"text\" label=\"Close\" (clicked)=\"showDialog.set(false)\"></iu-button>\n  </div>\n</iu-dialog>",
    importLine: "import { ButtonComponent, DialogComponent } from 'ng-m3';",
    code: "import { Component, signal } from '@angular/core';\nimport { ButtonComponent, DialogComponent } from 'ng-m3';\n\n@Component({\n  selector: 'app-exemplo-dialog',\n  imports: [ButtonComponent, DialogComponent],\n  template: `\n    <iu-button variant=\"outlined\" label=\"Open Dialog\" (clicked)=\"showDialog.set(true)\"></iu-button>\n    <iu-dialog [open]=\"showDialog()\" headline=\"Example Dialog\" (closed)=\"showDialog.set(false)\">\n      <p slot=\"content\">This is a dialog with some content.</p>\n      <div slot=\"actions\">\n        <iu-button variant=\"text\" label=\"Close\" (clicked)=\"showDialog.set(false)\"></iu-button>\n      </div>\n    </iu-dialog>\n  `,\n})\nexport class ExemploDialogComponent {\n  readonly showDialog = signal(false);\n}",
  },
};
