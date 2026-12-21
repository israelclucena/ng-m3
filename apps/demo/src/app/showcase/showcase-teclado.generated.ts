// GERADO por tools/gerar-teclado-vitrine.mjs — não editar à mão.
// Para regenerar: node tools/gerar-teclado-vitrine.mjs
// Última geração: 2026-12-21T15:29:49.732Z
//
// Cada linha vem de uma interação de teclado REAL (Playwright) contra a
// vitrine /showcase servida de verdade, conferindo o efeito esperado no
// componente @material/web por baixo do wrapper — nenhum texto aqui é
// digitado à mão por componente.
export interface TecladoComponente {
  readonly tecladoOk: boolean;
  readonly teclado: string | null;
}

export const SHOWCASE_TECLADO: Readonly<Record<string, TecladoComponente>> = {
  "button": { tecladoOk: true, teclado: "Tab foca; Enter ou Espaço ativa (dispara o clique)." },
  "icon-button": { tecladoOk: true, teclado: "Tab foca; Enter ou Espaço ativa (dispara o clique)." },
  "card": { tecladoOk: true, teclado: "Não interativo neste exemplo (sem `clickable`/`selectable`); quando ativado, Tab foca e Enter/Espaço aciona." },
  "checkbox": { tecladoOk: true, teclado: "Tab foca; Espaço alterna marcado/desmarcado." },
  "switch": { tecladoOk: true, teclado: "Tab foca; Espaço (ou Enter) liga/desliga." },
  "input": { tecladoOk: true, teclado: "Tab foca; digite para editar o texto." },
  "select": { tecladoOk: true, teclado: "Tab foca; Enter/Espaço abre a lista; setas ↑/↓ navegam; Enter escolhe; Esc fecha." },
  "tabs": { tecladoOk: true, teclado: "Tab foca a aba selecionada; setas ←/→ movem o foco entre abas; Enter/Espaço confirma a seleção." },
  "chip": { tecladoOk: true, teclado: "Tab foca o grupo com um único stop (o primeiro chip); setas ←/→ movem o foco entre os chips do grupo; Enter/Espaço ativa o chip focado (no filtro, alterna a seleção); o grupo tem papel \"toolbar\" e aria-label descrevendo o conjunto." },
  "list": { tecladoOk: true, teclado: "Não interativo neste exemplo (itens tipo `text`); use `type=\"button\"`/`\"link\"` para foco por Tab." },
  "dialog": { tecladoOk: true, teclado: "Tab foca o botão; Enter/Espaço abre o diálogo; Esc fecha." },
};
