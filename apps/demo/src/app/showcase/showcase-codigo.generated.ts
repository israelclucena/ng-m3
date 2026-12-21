// GERADO por tools/gerar-codigo-vitrine.mjs — não editar à mão.
// Para regenerar: node tools/gerar-codigo-vitrine.mjs
// Última geração: 2026-12-21T15:20:49.998Z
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
    code: "import { ButtonComponent } from 'ng-m3';\n\n<iu-button variant=\"primary\" label=\"Primary\"></iu-button>\n<iu-button variant=\"outlined\" label=\"Download\" icon=\"download\"></iu-button>\n<iu-button variant=\"primary\" label=\"Loading\" [loading]=\"true\"></iu-button>",
  },
  "input": {
    template: "<iu-input\n  variant=\"outlined\"\n  label=\"Email\"\n  type=\"email\"\n  prefixIcon=\"mail\"\n  placeholder=\"email@example.com\"\n></iu-input>",
    importLine: "import { InputComponent } from 'ng-m3';",
    code: "import { InputComponent } from 'ng-m3';\n\n<iu-input\n  variant=\"outlined\"\n  label=\"Email\"\n  type=\"email\"\n  prefixIcon=\"mail\"\n  placeholder=\"email@example.com\"\n></iu-input>",
  },
  "select": {
    template: "<iu-select variant=\"outlined\" label=\"Country\">\n  <md-select-option value=\"pt\"><div slot=\"headline\">Portugal</div></md-select-option>\n  <md-select-option value=\"es\"><div slot=\"headline\">Spain</div></md-select-option>\n</iu-select>",
    importLine: "import { SelectComponent } from 'ng-m3';",
    code: "import { SelectComponent } from 'ng-m3';\n\n<iu-select variant=\"outlined\" label=\"Country\">\n  <md-select-option value=\"pt\"><div slot=\"headline\">Portugal</div></md-select-option>\n  <md-select-option value=\"es\"><div slot=\"headline\">Spain</div></md-select-option>\n</iu-select>",
  },
  "chip": {
    template: "<iu-chip-set\n  ariaLabel=\"Filtros de dieta\"\n  [items]=\"[\n    { variant: 'assist', label: 'Help' },\n    { variant: 'filter', label: 'Vegetarian', selected: true },\n    { variant: 'input', label: 'John', removable: true }\n  ]\"\n></iu-chip-set>",
    importLine: "import { ChipSetComponent } from 'ng-m3';",
    code: "import { ChipSetComponent } from 'ng-m3';\n\n<iu-chip-set\n  ariaLabel=\"Filtros de dieta\"\n  [items]=\"[\n    { variant: 'assist', label: 'Help' },\n    { variant: 'filter', label: 'Vegetarian', selected: true },\n    { variant: 'input', label: 'John', removable: true }\n  ]\"\n></iu-chip-set>",
  },
  "list": {
    template: "<div class=\"list-wrap\">\n  <iu-list>\n    <iu-list-item headline=\"Inbox\" supportingText=\"5 new messages\"></iu-list-item>\n    <iu-list-item headline=\"Drafts\" supportingText=\"2 drafts\"></iu-list-item>\n    <iu-list-item headline=\"Disabled Item\" [disabled]=\"true\"></iu-list-item>\n  </iu-list>\n</div>",
    importLine: "import { ListComponent, ListItemComponent } from 'ng-m3';",
    code: "import { ListComponent, ListItemComponent } from 'ng-m3';\n\n<div class=\"list-wrap\">\n  <iu-list>\n    <iu-list-item headline=\"Inbox\" supportingText=\"5 new messages\"></iu-list-item>\n    <iu-list-item headline=\"Drafts\" supportingText=\"2 drafts\"></iu-list-item>\n    <iu-list-item headline=\"Disabled Item\" [disabled]=\"true\"></iu-list-item>\n  </iu-list>\n</div>",
  },
};
