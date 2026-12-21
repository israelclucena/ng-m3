#!/usr/bin/env node
// Eval real (não fabricado) da página /exemplo-lista — card
// ngm3-exemplo-lista-com-busca-e-estados.
//
// Sobe `nx serve demo` (mesma mecânica de zero-serving de
// tools/eval-exemplo-cadastro.mjs — mata o GRUPO do processo sempre, mesmo
// em erro) e, com um browser real (Playwright), confere ao vivo os
// critérios de aceite do card que nenhum teste jsdom cobre:
//
//   1. Busca só por teclado: Tab até o campo de busca, digitar um termo que
//      bate 1 item só → lista mostra 1 item e o aria-live anuncia
//      "1 item encontrado".
//   2. Chip de filtro só por teclado: Tab até o 1º chip, Enter pra
//      selecionar → lista filtra pela categoria do chip.
//   3. Os 4 estados (carregando, com dados, vazio, erro) via Tab+Enter nos
//      botões de simulação → cada um mostra o marcador certo no DOM.
//   4. axe-core (@axe-core/playwright) contra a página, no tema claro e no
//      tema escuro — zero violação de impacto serious/critical nos dois.
//   5. 360px de largura: sem overflow horizontal (scrollWidth <= viewport).
//
// Uso:
//   node tools/eval-exemplo-lista.mjs [--port 4360]
import { execSync, spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROUTE = '/exemplo-lista';

const args = process.argv.slice(2);
const portIdx = args.indexOf('--port');
const PORT = portIdx >= 0 ? args[portIdx + 1] : '4360';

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

const IMPACTO_GRAVE = new Set(['serious', 'critical']);

async function rodarAxe(page, tema) {
  if (tema === 'dark') {
    await page.evaluate(() => document.documentElement.classList.add('dark-theme'));
  } else {
    await page.evaluate(() => document.documentElement.classList.remove('dark-theme'));
  }
  await page.waitForTimeout(150);

  const { default: AxeBuilder } = await import('@axe-core/playwright');
  const results = await new AxeBuilder({ page }).include('.lista-exemplo').analyze();
  const graves = results.violations.filter((v) => IMPACTO_GRAVE.has(v.impact));
  return { graves, total: results.violations.length };
}

async function focusedInfo(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    const texto = (el?.textContent?.trim() || el?.closest('label')?.textContent?.trim() || '').slice(0, 60);
    // `label` dos componentes Material Web/ng-m3 é propriedade de instância
    // (Lit/Angular), não refletida como atributo — ler via `.label` direto,
    // nunca via getAttribute('label').
    return { tag: el?.tagName ?? null, label: el?.label ?? null, text: texto };
  });
}

async function tabAte(page, previsao, maxTabs = 40) {
  for (let i = 0; i < maxTabs; i++) {
    const info = await focusedInfo(page);
    if (previsao(info)) return true;
    await page.keyboard.press('Tab');
  }
  return false;
}

async function main() {
  const falhas = [];
  const serverProc = spawn('npx', ['nx', 'serve', 'demo', '--port', PORT], {
    cwd: ROOT,
    detached: true,
    stdio: 'ignore',
  });

  try {
    const up = await aguardarServidor(`http://localhost:${PORT}${ROUTE}`);
    if (!up) throw new Error(`servidor não respondeu em http://localhost:${PORT} a tempo`);

    const { chromium } = await import('@playwright/test');
    const browser = await chromium.launch();
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`http://localhost:${PORT}${ROUTE}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.lista-exemplo__stage', { timeout: 15000 });

    // ── 1. Busca só por teclado ────────────────────────────────────────
    // Único <md-outlined-text-field> na página (o campo de busca) — o
    // `label` não é refletido como atributo, então o tagName único basta.
    const achouBusca = await tabAte(page, (i) => i.tag === 'MD-OUTLINED-TEXT-FIELD');
    if (!achouBusca) {
      falhas.push('teclado: não achei o campo de busca (md-outlined-text-field) via Tab em 40 passos');
    } else {
      await page.keyboard.type('contraste');
      await page.waitForTimeout(150);

      // Escopado a `.lista-exemplo`: app.html (catálogo estático fora do
      // router-outlet) também tem seu próprio <iu-list> de demonstração.
      const itens = await page.locator('.lista-exemplo iu-list-item').count();
      if (itens !== 1) falhas.push(`busca "contraste": esperava 1 iu-list-item, achei ${itens}`);

      const anuncio = await page.locator('.lista-exemplo p.visually-hidden[aria-live="polite"]').first().textContent();
      if (!anuncio?.includes('1 item encontrado')) {
        falhas.push(`busca "contraste": aria-live esperado com "1 item encontrado", achei "${anuncio}"`);
      }

      // limpa a busca pro próximo bloco (apaga char a char — mais robusto
      // entre plataformas do que um atalho de "selecionar tudo")
      for (let i = 0; i < 'contraste'.length; i++) await page.keyboard.press('Backspace');
      await page.waitForTimeout(150);
    }

    // ── 2. Chip de filtro só por teclado ─────────────────────────────────
    const achouChip = await tabAte(page, (i) => i.tag === 'MD-FILTER-CHIP');
    if (!achouChip) {
      falhas.push('teclado: não achei nenhum md-filter-chip via Tab em 40 passos');
    } else {
      const categoriaFoco = await page.evaluate(() => document.activeElement?.label ?? null);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);

      const itensVisiveisTexto = await page.locator('.lista-exemplo iu-list-item').evaluateAll((els) =>
        els.map((el) => el.textContent ?? ''),
      );
      const todosDaCategoria = itensVisiveisTexto.every((s) => s.includes(categoriaFoco ?? ''));
      if (!todosDaCategoria || itensVisiveisTexto.length === 0) {
        falhas.push(`chip "${categoriaFoco}": filtro por teclado não restringiu a lista como esperado (itens: ${itensVisiveisTexto.length})`);
      }
    }

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.lista-exemplo__stage', { timeout: 15000 });

    // ── 3. Os 4 estados via Tab+Enter nos botões de simulação ────────────
    // Ordem igual à do DOM (botões lidos da esquerda pra direita) — Tab só
    // anda pra frente, então o teste segue a mesma ordem dos botões.
    const estados = [
      { rotulo: 'Carregando', confere: () => page.locator('.lista-exemplo [role="status"] iu-progress').count() },
      { rotulo: 'Com dados', confere: () => page.locator('.lista-exemplo iu-list').count() },
      { rotulo: 'Vazio', confere: () => page.locator('.lista-exemplo iu-empty-state').count() },
      { rotulo: 'Erro', confere: async () => ((await page.locator('.lista-exemplo').getByText('Tentar de novo').count()) > 0 ? 1 : 0) },
    ];
    for (const { rotulo, confere } of estados) {
      const achouBotao = await tabAte(page, (i) => i.text === rotulo, 50);
      if (!achouBotao) {
        falhas.push(`teclado: não achei o botão de estado "${rotulo}" via Tab`);
        continue;
      }
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
      const presente = await confere();
      if (!presente) falhas.push(`estado "${rotulo}": marcador esperado no DOM não apareceu`);
    }

    // ── 4. axe nos 2 temas ───────────────────────────────────────────────
    const claro = await rodarAxe(page, 'light');
    const escuro = await rodarAxe(page, 'dark');
    for (const v of claro.graves) {
      falhas.push(`axe (claro): ${v.impact} ${v.id} — ${v.help}`);
      for (const n of v.nodes) console.error(`    node: ${n.html.slice(0, 200)} | ${n.failureSummary}`);
    }
    for (const v of escuro.graves) {
      falhas.push(`axe (escuro): ${v.impact} ${v.id} — ${v.help}`);
      for (const n of v.nodes) console.error(`    node: ${n.html.slice(0, 200)} | ${n.failureSummary}`);
    }

    // ── 5. 360px sem overflow horizontal ─────────────────────────────────
    await page.setViewportSize({ width: 360, height: 800 });
    await page.waitForTimeout(150);
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    if (overflow.scrollWidth > overflow.clientWidth + 1) {
      falhas.push(`360px: overflow horizontal (scrollWidth=${overflow.scrollWidth} > clientWidth=${overflow.clientWidth})`);
    }

    await browser.close();

    console.log('--- resultado ---');
    console.log(`teclado (busca + chip + 4 estados): ${falhas.some((f) => f.includes('teclado') || f.includes('busca') || f.includes('chip') || f.includes('estado')) ? 'FALHOU' : 'OK'}`);
    console.log(`axe claro: ${claro.graves.length} violação(ões) grave(s), ${claro.total} no total`);
    console.log(`axe escuro: ${escuro.graves.length} violação(ões) grave(s), ${escuro.total} no total`);
    console.log(`360px sem overflow: ${overflow.scrollWidth <= overflow.clientWidth + 1 ? 'OK' : 'FALHOU'} (scrollWidth=${overflow.scrollWidth}, clientWidth=${overflow.clientWidth})`);

    if (falhas.length) {
      console.error(`\nFALHOU: ${falhas.length} problema(s):`);
      for (const f of falhas) console.error(`  - ${f}`);
      process.exitCode = 1;
      return;
    }
    console.log('\nPASSOU: busca e chip só-teclado filtram a lista, 4 estados alcançáveis só por teclado, 0 violação axe grave/crítica nos 2 temas, 360px sem overflow.');
  } catch (err) {
    console.error('FALHOU (erro inesperado):', err);
    process.exitCode = 1;
  } finally {
    matarServidor(serverProc);
    try {
      execSync(`pkill -9 -f "nx serve demo --port ${PORT}"`, { stdio: 'ignore' });
    } catch {
      // sem processo sobrando, ok
    }
  }
}

main();
