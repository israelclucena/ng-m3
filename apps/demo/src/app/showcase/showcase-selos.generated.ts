// GERADO por tools/gerar-selos-vitrine.mjs — não editar à mão.
// Para regenerar: node tools/gerar-selos-vitrine.mjs
// Última geração: 2026-12-20T15:33:45.716Z
//
// Cada selo vem de dados reais do repo (arquivo .spec.ts/.stories.ts
// existe no diretório do componente; axe-core rodado contra a seção do
// componente na /showcase servida de verdade) — nenhum valor aqui é
// digitado à mão por componente.
export interface SeloComponente {
  readonly temTeste: boolean;
  readonly temExemplo: boolean;
  readonly passaAxe: boolean | null;
  readonly violacoesAxe: number | null;
}

export const SHOWCASE_SELOS: Readonly<Record<string, SeloComponente>> = {
  "button": { temTeste: true, temExemplo: true, passaAxe: true, violacoesAxe: 0 },
  "icon-button": { temTeste: true, temExemplo: true, passaAxe: true, violacoesAxe: 0 },
  "card": { temTeste: true, temExemplo: true, passaAxe: true, violacoesAxe: 0 },
  "checkbox": { temTeste: true, temExemplo: true, passaAxe: true, violacoesAxe: 0 },
  "switch": { temTeste: true, temExemplo: true, passaAxe: true, violacoesAxe: 0 },
  "input": { temTeste: true, temExemplo: true, passaAxe: true, violacoesAxe: 0 },
  "select": { temTeste: true, temExemplo: true, passaAxe: true, violacoesAxe: 0 },
  "tabs": { temTeste: true, temExemplo: true, passaAxe: true, violacoesAxe: 0 },
  "chip": { temTeste: true, temExemplo: true, passaAxe: true, violacoesAxe: 0 },
  "list": { temTeste: true, temExemplo: true, passaAxe: true, violacoesAxe: 0 },
  "dialog": { temTeste: true, temExemplo: true, passaAxe: true, violacoesAxe: 0 },
};
