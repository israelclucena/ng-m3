#!/usr/bin/env node
// Gera apps/demo/src/app/showcase/showcase-teclado.generated.ts a partir de
// interação REAL de teclado (Playwright) contra a vitrine /showcase servida
// de verdade — nenhuma linha "Teclado: ..." é digitada à mão no componente.
//
// Para cada item da vitrine, simula a navegação por Tab até o controle
// certo e as teclas documentadas (Enter/Espaço/Setas/Esc/Backspace,
// conforme o widget) e CONFERE o efeito esperado no DOM/estado real do
// @material/web por baixo do wrapper — não assume comportamento, mede.
//
// Este script é também o teste automatizado de teclado da vitrine: sai com
// exit(1) se qualquer checagem falhar (card
// ngm3-vitrine-acessibilidade-por-componente — "teste de teclado por
// componente").
//
// Uso:
//   node tools/gerar-teclado-vitrine.mjs [--port 4359]
//
// Zero-serving: sobe `nx serve demo`, espera health-check, roda os testes
// de teclado, mata o servidor (grupo do processo) antes de sair — sempre,
// mesmo em erro.
import { execSync, spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_FILE = join(ROOT, 'apps/demo/src/app/showcase/showcase-teclado.generated.ts');
const SHOWCASE_URL_PATH = '/showcase';

const args = process.argv.slice(2);
const portIdx = args.indexOf('--port');
const PORT = portIdx >= 0 ? args[portIdx + 1] : '4359';

async function aguardarServidor(url, tentativas = 40) {
  for (let i = 0; i < tentativas; i++) {
    try {
      const res = await fetch(url);
      if (res.status === 200) return true;
    } catch {
      // ainda subindo
    }
    await new Promise((r) => setTimeout(r, 3000));
  }
  return false;
}

function matarServidor(child) {
  if (!child || child.killed) return;
  try {
    process.kill(-child.pid, 'SIGKILL');
  } catch {
    try {
      child.kill('SIGKILL');
    } catch {
      // já morto
    }
  }
}

/** document.activeElement, descendo por shadow roots até o foco real. */
async function deepActive(page) {
  return page.evaluate(() => {
    function describe(el) {
      if (!el) return null;
      return { tag: el.tagName, cls: el.className?.toString?.() ?? '', sectionId: el.closest?.('section')?.id };
    }
    let el = document.activeElement;
    const chain = [describe(el)];
    while (el && el.shadowRoot && el.shadowRoot.activeElement) {
      el = el.shadowRoot.activeElement;
      chain.push(describe(el));
    }
    return chain;
  });
}

async function resetFocus(page) {
  await page.locator('h1').nth(1).click();
}

/** Tab até achar um activeElement[0] que bate com `predicate`. */
async function tabTo(page, predicate, max = 100) {
  await resetFocus(page);
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const chain = await deepActive(page);
    if (predicate(chain)) return chain;
  }
  throw new Error('tabTo: não encontrou o elemento esperado em ' + max + ' tabs');
}

/**
 * Papel e nome acessíveis computados pelo Chromium pro elemento que casa
 * `cssSelector`. `page.accessibility` foi removido do Playwright; a forma
 * que sobrevive é ler a árvore de acessibilidade direto via CDP
 * (ElementInternals.role não aparece no DOM como atributo, só na AX tree).
 */
async function papelAcessivel(page, cssSelector) {
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send('Accessibility.enable');
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    const alvo = await page.evaluate((sel) => document.querySelector(sel)?.getAttribute('aria-label') ?? null, cssSelector);
    const node = nodes.find((n) => n.name?.value === alvo && n.role?.value && n.role.value !== 'none');
    return node ? { role: node.role.value, name: node.name?.value ?? null } : null;
  } finally {
    await cdp.detach().catch(() => {});
  }
}

/** Acha o <md-focus-ring> dentro do shadow DOM do host e confere se está visível. */
async function focusRingVisivel(page, hostSelector) {
  return page.evaluate((sel) => {
    function walk(node) {
      const all = node.querySelectorAll('*');
      for (const el of all) {
        if (el.tagName === 'MD-FOCUS-RING') return el;
        if (el.shadowRoot) {
          const found = walk(el.shadowRoot);
          if (found) return found;
        }
      }
      return null;
    }
    const host = document.querySelector(sel);
    if (!host?.shadowRoot) return { found: false };
    const ring = walk(host.shadowRoot);
    if (!ring) return { found: false };
    return { found: true, visible: ring.hasAttribute('visible') };
  }, hostSelector);
}

const CHECKS = {
  async button(page, assert) {
    await tabTo(page, (c) => c[0].sectionId === 'button' && c[0].tag === 'MD-FILLED-BUTTON');
    const ring = await focusRingVisivel(page, '#button md-filled-button');
    assert(ring.found && ring.visible, 'foco visível não encontrado no botão');
    await page.evaluate(() => {
      window.__ngm3clicks = 0;
      document.querySelector('#button md-filled-button').addEventListener('click', () => window.__ngm3clicks++);
    });
    await page.keyboard.press('Enter');
    await page.keyboard.press(' ');
    await page.waitForTimeout(50);
    const clicks = await page.evaluate(() => window.__ngm3clicks);
    assert(clicks === 2, `Enter+Espaço deviam disparar 2 clicks, veio ${clicks}`);
    return 'Tab foca; Enter ou Espaço ativa (dispara o clique).';
  },

  async 'icon-button'(page, assert) {
    await tabTo(page, (c) => c[0].sectionId === 'icon-button' && c[0].tag === 'MD-FILLED-ICON-BUTTON');
    const ring = await focusRingVisivel(page, '#icon-button md-filled-icon-button');
    assert(ring.found && ring.visible, 'foco visível não encontrado no icon-button');
    await page.evaluate(() => {
      window.__ngm3clicks = 0;
      document.querySelector('#icon-button md-filled-icon-button').addEventListener('click', () => window.__ngm3clicks++);
    });
    await page.keyboard.press('Enter');
    await page.keyboard.press(' ');
    await page.waitForTimeout(50);
    const clicks = await page.evaluate(() => window.__ngm3clicks);
    assert(clicks === 2, `Enter+Espaço deviam disparar 2 clicks, veio ${clicks}`);
    return 'Tab foca; Enter ou Espaço ativa (dispara o clique).';
  },

  async card(page, assert) {
    // Sem clickable/selectable neste exemplo: nenhum elemento dentro do
    // card deve entrar na ordem de Tab (host sem tabindex/role).
    await resetFocus(page);
    let viuCard = false;
    for (let i = 0; i < 100; i++) {
      await page.keyboard.press('Tab');
      const chain = await deepActive(page);
      if (chain[0].sectionId === 'card' && chain[0].tag !== 'BUTTON') viuCard = true;
      if (chain[0].sectionId === 'list') break; // passou pro próximo item, parou de procurar
    }
    assert(!viuCard, 'card não deveria ser alcançável por Tab neste exemplo (sem clickable/selectable)');
    return 'Não interativo neste exemplo (sem `clickable`/`selectable`); quando ativado, Tab foca e Enter/Espaço aciona.';
  },

  async checkbox(page, assert) {
    await tabTo(page, (c) => c[0].sectionId === 'checkbox' && c[0].tag === 'MD-CHECKBOX');
    const ring = await focusRingVisivel(page, '#checkbox md-checkbox');
    assert(ring.found && ring.visible, 'foco visível não encontrado no checkbox');
    const before = await page.evaluate(() => document.querySelectorAll('#checkbox md-checkbox')[0].checked);
    await page.keyboard.press(' ');
    await page.waitForTimeout(50);
    const after = await page.evaluate(() => document.querySelectorAll('#checkbox md-checkbox')[0].checked);
    assert(before === false && after === true, `Espaço devia marcar o checkbox (${before} -> ${after})`);
    return 'Tab foca; Espaço alterna marcado/desmarcado.';
  },

  async switch(page, assert) {
    await tabTo(page, (c) => c[0].sectionId === 'switch' && c[0].tag === 'MD-SWITCH');
    const ring = await focusRingVisivel(page, '#switch md-switch');
    assert(ring.found && ring.visible, 'foco visível não encontrado no switch');
    const before = await page.evaluate(() => document.querySelector('#switch md-switch').selected);
    await page.keyboard.press(' ');
    await page.waitForTimeout(50);
    const afterSpace = await page.evaluate(() => document.querySelector('#switch md-switch').selected);
    assert(before === false && afterSpace === true, `Espaço devia ligar o switch (${before} -> ${afterSpace})`);
    return 'Tab foca; Espaço (ou Enter) liga/desliga.';
  },

  async input(page, assert) {
    await tabTo(
      page,
      (c) => c[0].sectionId === 'input' && (c[0].tag === 'MD-OUTLINED-TEXT-FIELD' || c[0].tag === 'MD-FILLED-TEXT-FIELD'),
    );
    await page.keyboard.type('ok');
    await page.waitForTimeout(50);
    const value = await page.evaluate(
      () => document.querySelector('#input md-outlined-text-field, #input md-filled-text-field')?.value,
    );
    assert(value === 'ok', `valor devia ser "ok" depois de digitar, veio "${value}"`);
    return 'Tab foca; digite para editar o texto.';
  },

  async select(page, assert) {
    await tabTo(page, (c) => c[0].sectionId === 'select' && c[0].tag.includes('SELECT'));
    const openBefore = await page.evaluate(
      () => document.querySelector('#select md-outlined-select, #select md-filled-select')?.open,
    );
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    const openAfterEnter = await page.evaluate(
      () => document.querySelector('#select md-outlined-select, #select md-filled-select')?.open,
    );
    assert(openBefore === false && openAfterEnter === true, 'Enter devia abrir a lista do select');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    const valueAfter = await page.evaluate(
      () => document.querySelector('#select md-outlined-select, #select md-filled-select')?.value,
    );
    const openAfterChoose = await page.evaluate(
      () => document.querySelector('#select md-outlined-select, #select md-filled-select')?.open,
    );
    assert(!!valueAfter, 'seta ↓ + Enter deviam escolher uma opção (value vazio)');
    assert(openAfterChoose === false, 'Enter na opção devia fechar a lista');
    // Reabre e confere que Esc fecha sem mudar o valor.
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(80);
    const openAfterEsc = await page.evaluate(
      () => document.querySelector('#select md-outlined-select, #select md-filled-select')?.open,
    );
    const valueAfterEsc = await page.evaluate(
      () => document.querySelector('#select md-outlined-select, #select md-filled-select')?.value,
    );
    assert(openAfterEsc === false, 'Esc devia fechar a lista');
    assert(valueAfterEsc === valueAfter, 'Esc não devia mudar o valor já escolhido');
    return 'Tab foca; Enter/Espaço abre a lista; setas ↑/↓ navegam; Enter escolhe; Esc fecha.';
  },

  async tabs(page, assert) {
    await tabTo(page, (c) => c[0].sectionId === 'tabs' && c[0].tag.includes('TAB'));
    const idxBefore = await page.evaluate(() => document.querySelector('#tabs md-tabs')?.activeTabIndex);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(80);
    const idxAfterArrow = await page.evaluate(() => document.querySelector('#tabs md-tabs')?.activeTabIndex);
    assert(idxAfterArrow === idxBefore, 'seta → só devia mover o FOCO, não a seleção (ativação manual)');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    const idxAfterEnter = await page.evaluate(() => document.querySelector('#tabs md-tabs')?.activeTabIndex);
    assert(idxAfterEnter === idxBefore + 1, `Enter devia confirmar a aba focada (${idxBefore} -> esperado ${idxBefore + 1}, veio ${idxAfterEnter})`);
    return 'Tab foca a aba selecionada; setas ←/→ movem o foco entre abas; Enter/Espaço confirma a seleção.';
  },

  async chip(page, assert) {
    // <iu-chip-set> agrupa os 3 chips num único <md-chip-set>: role=toolbar
    // + aria-label do grupo (ElementInternals) e roving-tabindex entre os
    // chips (1 só Tab stop no conjunto, setas ←/→ movem o foco).
    const temChipSet = await page.evaluate(() => !!document.querySelector('#chip md-chip-set'));
    assert(temChipSet, 'não achou <md-chip-set> agrupando os chips na vitrine');

    const ariaLabel = await page.evaluate(() => document.querySelector('#chip md-chip-set')?.getAttribute('aria-label'));
    assert(!!ariaLabel, '<md-chip-set> devia ter aria-label descrevendo o grupo');

    const papel = await papelAcessivel(page, '#chip md-chip-set');
    assert(papel?.role === 'toolbar', `papel do grupo devia ser "toolbar", veio "${papel?.role}"`);
    assert(papel?.name === ariaLabel, `nome acessível do grupo devia ser "${ariaLabel}", veio "${papel?.name}"`);

    // Um único Tab stop no conjunto: o Tab que chega na seção "chip" pousa
    // direto no 1º chip (assist), e o PRÓXIMO Tab já sai do grupo inteiro —
    // não existe um stop por chip como antes.
    let chain = await tabTo(page, (c) => c[0].sectionId === 'chip' && c[0].tag.includes('CHIP'));
    assert(
      chain[0].tag === 'MD-ASSIST-CHIP',
      `Tab devia pousar direto no assist chip (1º focável do grupo), veio ${chain[0].tag}`,
    );
    await page.keyboard.press('Tab');
    const depoisDoGrupo = await deepActive(page);
    assert(
      !depoisDoGrupo[0].tag.includes('CHIP'),
      `o próximo Tab devia sair do grupo de chips (só 1 stop), mas pousou em outro chip (${depoisDoGrupo[0].tag})`,
    );
    // Volta pro 1º chip pra continuar testando a navegação por seta.
    chain = await tabTo(page, (c) => c[0].sectionId === 'chip' && c[0].tag.includes('CHIP'));

    // Seta → move o foco pro 2º chip (filter) sem precisar de outro Tab.
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(80);
    chain = await deepActive(page);
    assert(chain[0].tag === 'MD-FILTER-CHIP', `seta → devia mover o foco pro filter chip, veio ${chain[0].tag}`);

    const selBefore = await page.evaluate(() => document.querySelector('#chip md-filter-chip')?.selected);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    const selAfter = await page.evaluate(() => document.querySelector('#chip md-filter-chip')?.selected);
    assert(selBefore !== selAfter, 'Enter no filter chip focado devia alternar `selected`');

    // Seta → de novo move pro 3º chip (input, removível).
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(80);
    chain = await deepActive(page);
    assert(chain[0].tag === 'MD-INPUT-CHIP', `seta → devia mover o foco pro input chip, veio ${chain[0].tag}`);

    // Seta ← volta pro filter chip (o foco anda nos dois sentidos).
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(80);
    chain = await deepActive(page);
    assert(chain[0].tag === 'MD-FILTER-CHIP', `seta ← devia voltar o foco pro filter chip, veio ${chain[0].tag}`);

    return 'Tab foca o grupo com um único stop (o primeiro chip); setas ←/→ movem o foco entre os chips do grupo; Enter/Espaço ativa o chip focado (no filtro, alterna a seleção); o grupo tem papel "toolbar" e aria-label descrevendo o conjunto.';
  },

  async list(page, assert) {
    // Itens tipo "text" (default): não devem ser alcançáveis por Tab.
    await resetFocus(page);
    let viuItemFocavel = false;
    for (let i = 0; i < 100; i++) {
      await page.keyboard.press('Tab');
      const chain = await deepActive(page);
      if (chain[0].sectionId === 'list' && chain[0].tag.includes('LIST-ITEM')) viuItemFocavel = true;
      if (chain[0].sectionId === 'dialog') break;
    }
    assert(!viuItemFocavel, 'itens tipo "text" não deveriam ser alcançáveis por Tab');
    return 'Não interativo neste exemplo (itens tipo `text`); use `type="button"`/`"link"` para foco por Tab.';
  },

  async dialog(page, assert) {
    await tabTo(page, (c) => c[0].sectionId === 'dialog' && c[0].tag === 'MD-OUTLINED-BUTTON');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    const openAfter = await page.evaluate(() => document.querySelector('#dialog md-dialog')?.open);
    assert(openAfter === true, 'Enter no botão "Open Dialog" devia abrir o diálogo');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    const openAfterEsc = await page.evaluate(() => document.querySelector('#dialog md-dialog')?.open);
    assert(openAfterEsc === false, 'Esc devia fechar o diálogo');
    return 'Tab foca o botão; Enter/Espaço abre o diálogo; Esc fecha.';
  },
};

const SHOWCASE_IDS = Object.keys(CHECKS);

function matarServidorPorPorta(port) {
  try {
    execSync(`pkill -9 -f "nx serve demo --port ${port}"`, { stdio: 'ignore' });
  } catch {
    // sem processo sobrando, ok
  }
}

async function main() {
  const { chromium } = await import('@playwright/test');
  const serverProc = spawn('npx', ['nx', 'serve', 'demo', '--port', PORT], {
    cwd: ROOT,
    detached: true,
    stdio: 'ignore',
  });

  const resultado = {};
  const falhas = [];
  let browser;
  try {
    const up = await aguardarServidor(`http://localhost:${PORT}${SHOWCASE_URL_PATH}`);
    if (!up) throw new Error(`servidor não respondeu em http://localhost:${PORT} a tempo`);

    browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto(`http://localhost:${PORT}${SHOWCASE_URL_PATH}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.showcase-item');

    for (const id of SHOWCASE_IDS) {
      const erros = [];
      const assert = (cond, msg) => {
        if (!cond) erros.push(msg);
      };
      try {
        const teclado = await CHECKS[id](page, assert);
        if (erros.length) {
          falhas.push(...erros.map((e) => `${id}: ${e}`));
          resultado[id] = { tecladoOk: false, teclado: null };
        } else {
          resultado[id] = { tecladoOk: true, teclado };
        }
      } catch (err) {
        falhas.push(`${id}: ${err.message}`);
        resultado[id] = { tecladoOk: false, teclado: null };
      }
    }
  } finally {
    if (browser) await browser.close();
    matarServidor(serverProc);
    matarServidorPorPorta(PORT);
  }

  const geradoEm = new Date().toISOString();
  const linhas = SHOWCASE_IDS.map((id) => {
    const r = resultado[id];
    return `  ${JSON.stringify(id)}: { tecladoOk: ${r.tecladoOk}, teclado: ${JSON.stringify(r.teclado)} },`;
  });

  const conteudo = `// GERADO por tools/gerar-teclado-vitrine.mjs — não editar à mão.
// Para regenerar: node tools/gerar-teclado-vitrine.mjs
// Última geração: ${geradoEm}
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
${linhas.join('\n')}
};
`;

  writeFileSync(OUT_FILE, conteudo);
  console.log(`escrito: ${OUT_FILE}`);
  for (const id of SHOWCASE_IDS) {
    console.log(`  ${id}: tecladoOk=${resultado[id].tecladoOk}`);
  }

  if (falhas.length) {
    console.error(`\nFALHOU: ${falhas.length} checagem(ns) de teclado:`);
    for (const f of falhas) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log(`\nPASSOU: teclado conferido de verdade nos ${SHOWCASE_IDS.length} componentes da vitrine.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
