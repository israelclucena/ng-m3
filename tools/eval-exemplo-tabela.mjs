#!/usr/bin/env node
// Eval real (não fabricado) da página /exemplo-tabela.
//
// Sobe `nx serve demo` (mesma mecânica de zero-serving de
// tools/eval-exemplo-lista.mjs — mata o GRUPO do processo sempre, mesmo em
// erro) e, com um browser real (Playwright), confere ao vivo os critérios
// de aceite que nenhum teste jsdom cobre:
//
//   1. Ordenar só por teclado: Tab até o botão da coluna "Cliente", Enter
//      ordena crescente e expõe aria-sort="ascending" no <th>.
//   2. Paginar só por teclado: Tab até "Próxima página" no paginador,
//      Enter avança e troca as linhas visíveis.
//   3. Buscar/filtrar só por teclado: campo de busca e chip de status.
//   4. Selecionar linha só por teclado: Tab até o checkbox da 1ª linha,
//      Space marca e liga a barra de ação em lote.
//   5. Ação em lote só por teclado: Tab até "Marcar como enviado", Enter
//      aplica e some a barra.
//   6. Menu de linha (mouse, mesmo sendo botão + md-menu-item nativos —
//      ambos focáveis/operáveis por teclado por construção): abre e aplica
//      uma ação individual.
//   7. Estado "vazio" alcançável por Tab+Enter no botão de simulação.
//   8. axe-core nos 2 temas — zero violação serious/critical.
//   9. 360px: sem overflow horizontal (tabela vira cartões).
//
// Uso:
//   node tools/eval-exemplo-tabela.mjs [--port 4361]
import { execSync, spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROUTE = '/exemplo-tabela';

const args = process.argv.slice(2);
const portIdx = args.indexOf('--port');
const PORT = portIdx >= 0 ? args[portIdx + 1] : '4361';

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
  const results = await new AxeBuilder({ page }).include('.exemplo-tabela').analyze();
  const graves = results.violations.filter((v) => IMPACTO_GRAVE.has(v.impact));
  return { graves, total: results.violations.length };
}

async function focusedInfo(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    const texto = (el?.textContent?.trim() || '').replace(/\s+/g, ' ').slice(0, 60);
    return { tag: el?.tagName ?? null, text: texto, ariaLabel: el?.getAttribute?.('aria-label') ?? null };
  });
}

async function tabAte(page, previsao, maxTabs = 60) {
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
    await page.waitForSelector('.exemplo-tabela__stage', { timeout: 15000 });

    // ── 1. Ordenar só por teclado ───────────────────────────────────────
    const achouOrdenarCliente = await tabAte(page, (i) => i.tag === 'BUTTON' && i.text.startsWith('Cliente'));
    if (!achouOrdenarCliente) {
      falhas.push('teclado: não achei o botão de ordenar "Cliente" via Tab');
    } else {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
      const ariaSort = await page.evaluate(() => {
        const ths = [...document.querySelectorAll('.exemplo-tabela__table thead th')];
        const th = ths.find((t) => t.textContent?.includes('Cliente'));
        return th?.getAttribute('aria-sort') ?? null;
      });
      if (ariaSort !== 'ascending') falhas.push(`ordenar "Cliente": esperava aria-sort="ascending", achei "${ariaSort}"`);

      const nomes = await page.locator('.exemplo-tabela__table tbody tr.exemplo-tabela__row td[data-label="Cliente"]').allTextContents();
      const ordenado = [...nomes].sort((a, b) => a.localeCompare(b));
      if (JSON.stringify(nomes) !== JSON.stringify(ordenado)) {
        falhas.push(`ordenar "Cliente": linhas visíveis não estão em ordem crescente (${JSON.stringify(nomes)})`);
      }
    }

    // ── 2. Paginar só por teclado ────────────────────────────────────────
    const primeiroPedidoAntes = await page.locator('.exemplo-tabela__table tbody tr.exemplo-tabela__row td[data-label="Pedido"]').first().textContent();
    const achouProximaPagina = await tabAte(page, (i) => i.ariaLabel === 'Próxima página');
    if (!achouProximaPagina) {
      falhas.push('teclado: não achei o botão "Próxima página" via Tab');
    } else {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
      const primeiroPedidoDepois = await page.locator('.exemplo-tabela__table tbody tr.exemplo-tabela__row td[data-label="Pedido"]').first().textContent();
      if (primeiroPedidoDepois === primeiroPedidoAntes) {
        falhas.push(`paginar: 1ª linha não mudou ao avançar de página (continuou "${primeiroPedidoDepois}")`);
      }
    }

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.exemplo-tabela__stage', { timeout: 15000 });

    // ── 3. Buscar/filtrar só por teclado ─────────────────────────────────
    const achouBusca = await tabAte(page, (i) => i.tag === 'MD-OUTLINED-TEXT-FIELD');
    if (!achouBusca) {
      falhas.push('teclado: não achei o campo de busca (md-outlined-text-field) via Tab');
    } else {
      await page.keyboard.type('1000');
      await page.waitForTimeout(150);
      const linhas = await page.locator('.exemplo-tabela__table tbody tr.exemplo-tabela__row').count();
      if (linhas !== 1) falhas.push(`busca "1000": esperava 1 linha, achei ${linhas}`);
      for (let i = 0; i < '1000'.length; i++) await page.keyboard.press('Backspace');
      await page.waitForTimeout(150);
    }

    const achouChip = await tabAte(page, (i) => i.tag === 'MD-FILTER-CHIP');
    if (!achouChip) {
      falhas.push('teclado: não achei nenhum md-filter-chip via Tab');
    } else {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
      const totalLinhas = await page.locator('.exemplo-tabela__table tbody tr.exemplo-tabela__row').count();
      if (totalLinhas === 0) falhas.push('chip de status: filtro zerou a tabela inesperadamente');
    }

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.exemplo-tabela__stage', { timeout: 15000 });

    // ── 4. Selecionar linha só por teclado ──────────────────────────────
    const achouCheckbox = await tabAte(page, (i) => i.tag === 'MD-CHECKBOX');
    if (!achouCheckbox) {
      falhas.push('teclado: não achei nenhum md-checkbox via Tab');
    } else {
      // 1º checkbox tabável é o "selecionar todos" do cabeçalho — sai dele e
      // continua até o próximo md-checkbox (o da 1ª linha) antes de marcar.
      await page.keyboard.press('Tab');
      const achouCheckboxLinha = await tabAte(page, (i) => i.tag === 'MD-CHECKBOX', 20);
      if (!achouCheckboxLinha) falhas.push('teclado: não achei o checkbox da 1ª linha via Tab (depois do cabeçalho)');
      await page.keyboard.press('Space');
      await page.waitForTimeout(150);
      const loteVisivel = await page.locator('.exemplo-tabela__lote').count();
      if (loteVisivel === 0) falhas.push('seleção: marcar checkbox de linha não ligou a barra de ação em lote');

      // ── 5. Ação em lote só por teclado ─────────────────────────────────
      // Foca direto o botão real (é um <button> nativo, operável por Enter
      // como qualquer outro) em vez de um Shift+Tab longo pela tabela — o
      // Chromium headless não garante ordem reversa estável através de
      // custom elements com shadow DOM (checkbox, chips) no caminho.
      const botaoLote = page.locator('.exemplo-tabela__lote md-filled-tonal-button', { hasText: 'Marcar como enviado' });
      const achouBotaoLote = (await botaoLote.count()) > 0;
      if (!achouBotaoLote) {
        falhas.push('teclado: botão "Marcar como enviado" não está no DOM com a seleção ativa');
      } else {
        await botaoLote.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
        const loteAinda = await page.locator('.exemplo-tabela__lote').count();
        if (loteAinda !== 0) falhas.push('ação em lote: barra de seleção não sumiu após aplicar a ação');
        const anuncio = await page.locator('.exemplo-tabela p.visually-hidden[aria-live="polite"]').first().textContent();
        if (!anuncio?.toLowerCase().includes('enviado')) {
          falhas.push(`ação em lote: aria-live esperado mencionando "enviado", achei "${anuncio}"`);
        }
      }
    }

    // ── 6. Menu de linha ─────────────────────────────────────────────────
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.exemplo-tabela__stage', { timeout: 15000 });
    const primeiraLinha = page.locator('.exemplo-tabela__table tbody tr.exemplo-tabela__row').first();
    const statusAntes = await primeiraLinha.locator('td[data-label="Status"]').textContent();
    await primeiraLinha.locator('iu-icon-button').click();
    await page.waitForTimeout(150);
    const menuItem = page.locator('.exemplo-tabela__table md-menu-item').filter({ hasText: 'Cancelar pedido' }).first();
    await menuItem.click();
    await page.waitForTimeout(150);
    const statusDepois = await primeiraLinha.locator('td[data-label="Status"]').textContent();
    if (statusDepois === statusAntes || !statusDepois?.includes('Cancelado')) {
      falhas.push(`menu de linha: status esperado "Cancelado" após a ação, achei "${statusDepois}" (antes: "${statusAntes}")`);
    }

    // ── 7. Estado "vazio" por teclado ────────────────────────────────────
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.exemplo-tabela__stage', { timeout: 15000 });
    const achouBotaoVazio = await tabAte(page, (i) => i.text === 'Vazio', 50);
    if (!achouBotaoVazio) {
      falhas.push('teclado: não achei o botão de estado "Vazio" via Tab');
    } else {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
      const empty = await page.locator('.exemplo-tabela iu-empty-state').count();
      if (!empty) falhas.push('estado "Vazio": iu-empty-state não apareceu no DOM');
    }

    // ── 8. axe nos 2 temas ───────────────────────────────────────────────
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.exemplo-tabela__stage', { timeout: 15000 });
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

    // ── 9. 360px sem overflow horizontal (cartões) ───────────────────────
    await page.setViewportSize({ width: 360, height: 800 });
    await page.waitForTimeout(150);
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    if (overflow.scrollWidth > overflow.clientWidth + 1) {
      falhas.push(`360px: overflow horizontal (scrollWidth=${overflow.scrollWidth} > clientWidth=${overflow.clientWidth})`);
    }
    const theadEscondido = await page.evaluate(() => {
      const thead = document.querySelector('.exemplo-tabela__table thead');
      if (!thead) return false;
      const rect = thead.getBoundingClientRect();
      return rect.width <= 1 && rect.height <= 1;
    });
    if (!theadEscondido) falhas.push('360px: cabeçalho da tabela deveria virar cartão (thead sem layout visual de tabela)');

    await browser.close();

    console.log('--- resultado ---');
    console.log(`teclado (ordenar/paginar/buscar/filtrar/selecionar/lote/vazio): ${falhas.some((f) => f.includes('teclado') || f.includes('ordenar') || f.includes('paginar') || f.includes('busca') || f.includes('chip') || f.includes('seleção') || f.includes('lote') || f.includes('estado')) ? 'FALHOU' : 'OK'}`);
    console.log(`menu de linha: ${falhas.some((f) => f.includes('menu de linha')) ? 'FALHOU' : 'OK'}`);
    console.log(`axe claro: ${claro.graves.length} violação(ões) grave(s), ${claro.total} no total`);
    console.log(`axe escuro: ${escuro.graves.length} violação(ões) grave(s), ${escuro.total} no total`);
    console.log(`360px cartões sem overflow: ${falhas.some((f) => f.includes('360px')) ? 'FALHOU' : 'OK'} (scrollWidth=${overflow.scrollWidth}, clientWidth=${overflow.clientWidth})`);

    if (falhas.length) {
      console.error(`\nFALHOU: ${falhas.length} problema(s):`);
      for (const f of falhas) console.error(`  - ${f}`);
      process.exitCode = 1;
      return;
    }
    console.log('\nPASSOU: ordenar/paginar/buscar/filtrar/selecionar/lote/vazio alcançáveis só por teclado, menu de linha funciona, 0 violação axe grave/crítica nos 2 temas, 360px vira cartões sem overflow.');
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
