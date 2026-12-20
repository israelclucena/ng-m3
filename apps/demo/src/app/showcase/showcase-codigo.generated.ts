// GERADO por tools/gerar-codigo-vitrine.mjs — não editar à mão.
// Para regenerar: node tools/gerar-codigo-vitrine.mjs
// Última geração: 2026-12-20T15:31:35.759Z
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
    template: "<iu-chip variant=\"assist\" label=\"Help\"></iu-chip>\n<iu-chip variant=\"filter\" label=\"Vegetarian\" [selected]=\"true\"></iu-chip>\n<iu-chip variant=\"input\" label=\"John\" [removable]=\"true\"></iu-chip>",
    importLine: "import { ChipComponent } from 'ng-m3';",
    code: "import { ChipComponent } from 'ng-m3';\n\n<iu-chip variant=\"assist\" label=\"Help\"></iu-chip>\n<iu-chip variant=\"filter\" label=\"Vegetarian\" [selected]=\"true\"></iu-chip>\n<iu-chip variant=\"input\" label=\"John\" [removable]=\"true\"></iu-chip>",
  },
  "list": {
    template: "<div class=\"list-wrap\">\n  <iu-list>\n    <iu-list-item headline=\"Inbox\" supportingText=\"5 new messages\"></iu-list-item>\n    <iu-list-item headline=\"Drafts\" supportingText=\"2 drafts\"></iu-list-item>\n    <iu-list-item headline=\"Disabled Item\" [disabled]=\"true\"></iu-list-item>\n  </iu-list>\n</div>",
    importLine: "import { ListComponent, ListItemComponent } from 'ng-m3';",
    code: "import { ListComponent, ListItemComponent } from 'ng-m3';\n\n<div class=\"list-wrap\">\n  <iu-list>\n    <iu-list-item headline=\"Inbox\" supportingText=\"5 new messages\"></iu-list-item>\n    <iu-list-item headline=\"Drafts\" supportingText=\"2 drafts\"></iu-list-item>\n    <iu-list-item headline=\"Disabled Item\" [disabled]=\"true\"></iu-list-item>\n  </iu-list>\n</div>",
  },
};
