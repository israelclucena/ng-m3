#!/usr/bin/env node
// Eval real (não fabricado) da página /exemplo-configuracoes.
//
// Sobe `nx serve demo` (mesma mecânica de zero-serving de
// tools/eval-exemplo-cadastro.mjs — mata o GRUPO do processo sempre, mesmo em
// erro) e, com um browser real (Playwright), confere ao vivo os critérios
// de aceite que nenhum teste jsdom cobre:
//
//   1. Fluxo só por teclado: alterar um campo (Tab até o interruptor de
//      notificações push, Espaço) → aviso de alterações não salvas aparece;
//      Tab até "Salvar", Enter → aviso some e o valor persiste
//      (recarregar a página mantém o interruptor ligado); alterar de novo e
//      Tab até "Descartar", Enter → volta ao valor salvo; Tab até "Voltar ao
//      padrão", Enter → aviso aparece de novo (padrão difere do salvo).
//   2. axe-core (@axe-core/playwright) contra a página, no tema claro e no
//      tema escuro — zero violação de impacto serious/critical nos dois.
//   3. 360px de largura: sem overflow horizontal (scrollWidth <= viewport).
//
// Uso:
//   node tools/eval-exemplo-configuracoes.mjs [--port 4361]
import { execSync, spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROUTE = '/exemplo-configuracoes';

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
  const results = await new AxeBuilder({ page }).include('.configuracoes-exemplo').analyze();
  const graves = results.violations.filter((v) => IMPACTO_GRAVE.has(v.impact));
  return { graves, total: results.violations.length };
}

async function focusedInfo(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    const texto = (el?.textContent?.trim() || el?.closest('label')?.textContent?.trim() || '').slice(0, 60);
    return { tag: el?.tagName ?? null, text: texto };
  });
}

async function tabAteTexto(page, textoAlvo, maxTabs = 50) {
  for (let i = 0; i < maxTabs; i++) {
    const info = await focusedInfo(page);
    if (info.text?.includes(textoAlvo)) return true;
    await page.keyboard.press('Tab');
  }
  return false;
}

// Conta o banner de "alterações não salvas" pela classe, não pelo texto —
// o mesmo texto aparece sempre, literal, dentro do bloco de código copiável
// (fonte do HTML da página), o que faria um locator por texto encontrar um
// falso positivo mesmo com o banner real escondido.
async function contarAviso(page) {
  return page.locator('.configuracoes-exemplo__aviso').count();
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
    await page.waitForSelector('.configuracoes-exemplo', { timeout: 15000 });

    // ── 1a. Teclado: alterar (Tab até o interruptor de notificações push, Espaço) ──
    const achouPush = await tabAteTexto(page, 'Notificações push');
    if (!achouPush) {
      falhas.push('teclado: não achei "Notificações push" via Tab');
    } else {
      await page.keyboard.press('Space');
      await page.waitForTimeout(150);
      const avisoApareceu = await contarAviso(page);
      if (avisoApareceu === 0) falhas.push('alterar: aviso de alterações não salvas não apareceu depois de alternar o interruptor');
    }

    // ── 1b. Teclado: Tab até "Salvar", Enter → aviso some e persiste ───────
    const achouSalvar = await tabAteTexto(page, 'Salvar', 20);
    if (!achouSalvar) {
      falhas.push('teclado: não achei "Salvar" via Tab depois de alterar');
    } else {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
      const avisoSumiu = await contarAviso(page);
      if (avisoSumiu !== 0) falhas.push('salvar: aviso de alterações não salvas continuou visível depois de "Salvar"');

      await page.reload({ waitUntil: 'networkidle' });
      await page.waitForSelector('.configuracoes-exemplo', { timeout: 15000 });
      const persistiu = await page.evaluate(() => {
        const raw = localStorage.getItem('ngm3-exemplo-configuracoes');
        return raw ? JSON.parse(raw).notificacoesPush : null;
      });
      if (persistiu !== true) falhas.push(`salvar: valor não persistiu no localStorage após recarregar (lido: ${persistiu})`);
    }

    // ── 1c. Teclado: alterar de novo e "Descartar" → volta ao valor salvo ──
    const achouPush2 = await tabAteTexto(page, 'Notificações push', 50);
    if (!achouPush2) {
      falhas.push('teclado: não achei "Notificações push" via Tab na 2ª rodada');
    } else {
      await page.keyboard.press('Space');
      await page.waitForTimeout(150);
      const achouDescartar = await tabAteTexto(page, 'Descartar', 20);
      if (!achouDescartar) {
        falhas.push('teclado: não achei "Descartar" via Tab depois de alterar de novo');
      } else {
        await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
        const avisoSumiuDescartar = await contarAviso(page);
        if (avisoSumiuDescartar !== 0) falhas.push('descartar: aviso continuou visível depois de "Descartar"');
      }
    }

    // ── 1d. Teclado: "Voltar ao padrão" → aviso reaparece (padrão ≠ salvo) ──
    const achouPadrao = await tabAteTexto(page, 'Voltar ao padrão', 50);
    if (!achouPadrao) {
      falhas.push('teclado: não achei "Voltar ao padrão" via Tab');
    } else {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
      const avisoAposPadrao = await contarAviso(page);
      if (avisoAposPadrao === 0) falhas.push('voltar ao padrão: aviso não apareceu (esperado, pois o salvo tinha notificacoesPush=true)');
    }

    // ── 2. axe nos 2 temas ─────────────────────────────────────────────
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

    // ── 3. 360px sem overflow horizontal ─────────────────────────────────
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
    console.log(`teclado (alterar→aviso, salvar→persiste+some, descartar→reverte, voltar ao padrão→aviso): ${falhas.some((f) => f.includes('teclado') || f.includes('alterar') || f.includes('salvar') || f.includes('descartar') || f.includes('padrão')) ? 'FALHOU' : 'OK'}`);
    console.log(`axe claro: ${claro.graves.length} violação(ões) grave(s), ${claro.total} no total`);
    console.log(`axe escuro: ${escuro.graves.length} violação(ões) grave(s), ${escuro.total} no total`);
    console.log(`360px sem overflow: ${overflow.scrollWidth <= overflow.clientWidth + 1 ? 'OK' : 'FALHOU'} (scrollWidth=${overflow.scrollWidth}, clientWidth=${overflow.clientWidth})`);

    if (falhas.length) {
      console.error(`\nFALHOU: ${falhas.length} problema(s):`);
      for (const f of falhas) console.error(`  - ${f}`);
      process.exitCode = 1;
      return;
    }
    console.log('\nPASSOU: fluxo só-teclado (alterar, salvar, descartar, voltar ao padrão), 0 violação axe grave/crítica nos 2 temas, 360px sem overflow.');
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
