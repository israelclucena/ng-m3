// GERADO por tools/gerar-codigo-lista-exemplo.mjs — não editar à mão.
// Para regenerar: node tools/gerar-codigo-lista-exemplo.mjs
// Última geração: 2026-12-21T22:18:45.853Z
//
// template/code vêm do próprio apps/demo/src/app/lista-exemplo/lista-exemplo.html
// (bloco @case que a página realmente compila) — nunca digitados aqui.
// importLine vem do selector: real de cada componente em libs/core.
export interface CodigoListaExemplo {
  readonly template: string;
  readonly importLine: string;
  readonly code: string;
}

export const LISTA_EXEMPLO_CODIGO: CodigoListaExemplo = {
  template: "<div class=\"lista-exemplo__toolbar\">\n  <iu-input\n    type=\"search\"\n    variant=\"outlined\"\n    label=\"Buscar tarefas\"\n    placeholder=\"Buscar por título ou responsável\"\n    prefixIcon=\"search\"\n    [(value)]=\"busca\"\n  ></iu-input>\n\n  <div class=\"lista-exemplo__campo\">\n    <span class=\"lista-exemplo__rotulo-grupo\" id=\"lista-exemplo-categorias-label\">Categoria</span>\n    <iu-chip-set\n      ariaLabel=\"Filtrar tarefas por categoria\"\n      [items]=\"categoriasChips()\"\n      (selectedChange)=\"onCategoriaChange($event)\"\n    ></iu-chip-set>\n  </div>\n</div>\n\n@if (itensFiltrados().length > 0) {\n  <iu-list>\n    @for (tarefa of itensFiltrados(); track tarefa.id) {\n      <iu-list-item\n        [headline]=\"tarefa.titulo\"\n        [supportingText]=\"'Responsável: ' + tarefa.responsavel + ' · ' + tarefa.categoria\"\n      ></iu-list-item>\n    }\n  </iu-list>\n} @else {\n  <p class=\"lista-exemplo__sem-resultado\">Nenhum item corresponde à busca ou aos filtros atuais.</p>\n}",
  importLine: "import { InputComponent, ChipSetComponent, ListComponent, ListItemComponent } from 'ng-m3';",
  code: "import { InputComponent, ChipSetComponent, ListComponent, ListItemComponent } from 'ng-m3';\n\n<div class=\"lista-exemplo__toolbar\">\n  <iu-input\n    type=\"search\"\n    variant=\"outlined\"\n    label=\"Buscar tarefas\"\n    placeholder=\"Buscar por título ou responsável\"\n    prefixIcon=\"search\"\n    [(value)]=\"busca\"\n  ></iu-input>\n\n  <div class=\"lista-exemplo__campo\">\n    <span class=\"lista-exemplo__rotulo-grupo\" id=\"lista-exemplo-categorias-label\">Categoria</span>\n    <iu-chip-set\n      ariaLabel=\"Filtrar tarefas por categoria\"\n      [items]=\"categoriasChips()\"\n      (selectedChange)=\"onCategoriaChange($event)\"\n    ></iu-chip-set>\n  </div>\n</div>\n\n@if (itensFiltrados().length > 0) {\n  <iu-list>\n    @for (tarefa of itensFiltrados(); track tarefa.id) {\n      <iu-list-item\n        [headline]=\"tarefa.titulo\"\n        [supportingText]=\"'Responsável: ' + tarefa.responsavel + ' · ' + tarefa.categoria\"\n      ></iu-list-item>\n    }\n  </iu-list>\n} @else {\n  <p class=\"lista-exemplo__sem-resultado\">Nenhum item corresponde à busca ou aos filtros atuais.</p>\n}",
};
