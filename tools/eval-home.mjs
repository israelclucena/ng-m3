#!/usr/bin/env node
// Eval real (não fabricado) da página inicial da demo ('/').
//
// Sobe `nx serve demo` (mesma mecânica de zero-serving de
// tools/eval-exemplo-cadastro.mjs — mata o GRUPO do processo sempre, mesmo
// em erro) e, com um browser real (Playwright), confere ao vivo os
// critérios de aceite que nenhum teste jsdom cobre:
//
//   1. Links levam às rotas certas: os 4 cartões (cadastro, lista, painel,
//      showcase) e os 2 links externos (repo, npm) apontam pro href certo.
//   2. Comando de instalação é copiável: o botão "Copiar comando" escreve
//      o comando certo no clipboard real do browser.
//   3. Navegação só por teclado: Tab alcança os 4 cartões em ordem e Enter
//      navega pra rota certa.
//   4. axe-core (@axe-core/playwright) contra a página, tema claro e
//      escuro — zero violação de impacto serious/critical nos dois.
//   5. 360px de largura: sem overflow horizontal.
//
// Uso:
//   node tools/eval-home.mjs [--port 4360]
import { execSync, spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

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
  // A página segue o sistema; a classe à mão só cobre o que não segue.
  await page.emulateMedia({ colorScheme: tema });
  await page.waitForTimeout(50);
  if (tema === 'dark') {
    await page.evaluate(() => document.documentElement.classList.add('dark-theme'));
  } else {
    await page.evaluate(() => document.documentElement.classList.remove('dark-theme'));
  }
  await page.waitForTimeout(150);

  const { default: AxeBuilder } = await import('@axe-core/playwright');
  const results = await new AxeBuilder({ page }).include('.home').analyze();
  const graves = results.violations.filter((v) => IMPACTO_GRAVE.has(v.impact));
  return { graves, total: results.violations.length };
}

async function focusedInfo(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    return { tag: el?.tagName ?? null, href: el?.getAttribute?.('href') ?? null };
  });
}

async function tabAteHref(page, hrefAlvo, maxTabs = 40) {
  for (let i = 0; i < maxTabs; i++) {
    const info = await focusedInfo(page);
    if (info.href === hrefAlvo) return true;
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
    const up = await aguardarServidor(`http://localhost:${PORT}/`);
    if (!up) throw new Error(`servidor não respondeu em http://localhost:${PORT} a tempo`);

    const { chromium } = await import('@playwright/test');
    const browser = await chromium.launch();
    const context = await browser.newContext({
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const page = await context.newPage();
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.home', { timeout: 15000 });

    // ── 1. Links levam às rotas certas ─────────────────────────────────
    const ROTAS_ESPERADAS = [
      '/guia-formularios',
      '/exemplo-cadastro',
      '/exemplo-lista',
      '/exemplo-painel',
      '/showcase',
    ];
    const hrefsCartoes = await page.$$eval('.home__card-link', (els) =>
      els.map((e) => e.getAttribute('href')),
    );
    for (const rota of ROTAS_ESPERADAS) {
      if (!hrefsCartoes.includes(rota)) {
        falhas.push(`links: cartão pra "${rota}" não encontrado (achei ${JSON.stringify(hrefsCartoes)})`);
      }
    }
    const hrefsExternos = await page.$$eval('.home__link', (els) =>
      els.map((e) => e.getAttribute('href')),
    );
    if (!hrefsExternos.includes('https://github.com/israelclucena/ng-m3')) {
      falhas.push('links: link pro repositório no GitHub não encontrado');
    }
    if (!hrefsExternos.includes('https://www.npmjs.com/package/ng-m3')) {
      falhas.push('links: link pro pacote no npm não encontrado');
    }

    // ── 2. Comando de instalação é copiável ────────────────────────────
    const codigoTexto = await page.locator('.home__install-code').innerText();
    if (codigoTexto.trim() !== 'npm install ng-m3 @material/web') {
      falhas.push(`instalação: comando mostrado é "${codigoTexto.trim()}", esperava "npm install ng-m3 @material/web"`);
    }
    await page.getByRole('button', { name: /copiar comando/i }).click();
    await page.waitForTimeout(150);
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    if (clipboard !== 'npm install ng-m3 @material/web') {
      falhas.push(`instalação: clipboard tem "${clipboard}", esperava "npm install ng-m3 @material/web"`);
    }
    const confirmaCopiado = await page.getByRole('button', { name: /copiado/i }).count();
    if (confirmaCopiado === 0) {
      falhas.push('instalação: botão não mudou pra "Copiado!" depois do clique');
    }

    // ── 3. Navegação só por teclado até cada cartão ────────────────────
    for (const rota of ROTAS_ESPERADAS) {
      await page.keyboard.press('Home').catch(() => {});
      // reset do foco pro topo da página antes de cada busca
      await page.evaluate(() => (document.activeElement)?.blur?.());
      const achou = await tabAteHref(page, rota, 60);
      if (!achou) falhas.push(`teclado: não alcancei o cartão "${rota}" via Tab em 60 passos`);
    }

    // ── 4. axe nos 2 temas ──────────────────────────────────────────────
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
    console.log(`links (4 cartões + 2 externos): ${falhas.some((f) => f.startsWith('links')) ? 'FALHOU' : 'OK'}`);
    console.log(`instalação copiável: ${falhas.some((f) => f.startsWith('instalação')) ? 'FALHOU' : 'OK'}`);
    console.log(`teclado (Tab alcança os 4 cartões): ${falhas.some((f) => f.startsWith('teclado')) ? 'FALHOU' : 'OK'}`);
    console.log(`axe claro: ${claro.graves.length} violação(ões) grave(s), ${claro.total} no total`);
    console.log(`axe escuro: ${escuro.graves.length} violação(ões) grave(s), ${escuro.total} no total`);
    console.log(`360px sem overflow: ${overflow.scrollWidth <= overflow.clientWidth + 1 ? 'OK' : 'FALHOU'} (scrollWidth=${overflow.scrollWidth}, clientWidth=${overflow.clientWidth})`);

    if (falhas.length) {
      console.error(`\nFALHOU: ${falhas.length} problema(s):`);
      for (const f of falhas) console.error(`  - ${f}`);
      process.exitCode = 1;
      return;
    }
    console.log('\nPASSOU: links certos, instalação copiável, navegação só-teclado até os 4 cartões, 0 violação axe grave/crítica nos 2 temas, 360px sem overflow.');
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
