#!/usr/bin/env node
// Eval real (não fabricado) da página /exemplo-painel — card
// ngm3-exemplo-painel-com-navegacao-lateral.
//
// Sobe `nx serve demo` (mesma mecânica de zero-serving de
// tools/eval-exemplo-lista.mjs — mata o GRUPO do processo sempre, mesmo
// em erro) e, com um browser real (Playwright), confere ao vivo os
// critérios de aceite do card que nenhum teste jsdom cobre:
//
//   1. Nav lateral só por teclado (1280px): Tab até o item "Relatórios" do
//      iu-nav-rail (aria-label), Enter → conteúdo troca pro mock "Em
//      construção" e o aria-current="page" muda pro item certo.
//   2. Abas só por teclado: Tab até md-primary-tab, seta → direita só move
//      o FOCO (ativação manual, mesmo contrato de tools/gerar-teclado-
//      vitrine.mjs#tabs), Enter confirma e troca pra "Atividade" →
//      cartões de indicador somem, lista de atividade aparece.
//   3. Barra inferior só por teclado (360px): Tab até o botão
//      "Configurações" da barra inferior, Enter → mesma troca de seção +
//      aria-current no botão certo.
//   4. Troca lateral/barra: a 1280px o nav-rail está visível e a barra
//      inferior está oculta; a 360px é o oposto.
//   5. axe-core (@axe-core/playwright) contra a página, no tema claro e no
//      tema escuro — zero violação de impacto serious/critical nos dois.
//   6. 360px de largura: sem overflow horizontal (scrollWidth <= viewport).
//
// Uso:
//   node tools/eval-exemplo-painel.mjs [--port 4361]
import { execSync, spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROUTE = '/exemplo-painel';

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
  const results = await new AxeBuilder({ page }).include('.painel-exemplo').analyze();
  const graves = results.violations.filter((v) => IMPACTO_GRAVE.has(v.impact));
  return { graves, total: results.violations.length };
}

async function focusedInfo(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    const texto = (el?.textContent?.trim() || '').slice(0, 60);
    return {
      tag: el?.tagName ?? null,
      ariaLabel: el?.getAttribute?.('aria-label') ?? null,
      text: texto,
    };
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

    // ── 1. Nav lateral só por teclado (1280px) ───────────────────────────
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`http://localhost:${PORT}${ROUTE}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.painel-exemplo__shell', { timeout: 15000 });

    const achouRelatorios = await tabAte(page, (i) => i.ariaLabel === 'Relatórios');
    if (!achouRelatorios) {
      falhas.push('teclado: não achei o item "Relatórios" do nav lateral (aria-label) via Tab em 40 passos');
    } else {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);

      const mock = await page.locator('.painel-exemplo iu-empty-state').count();
      if (mock !== 1) falhas.push(`nav lateral → "Relatórios": esperava iu-empty-state de mock, achei ${mock}`);

      const ariaCurrent = await page
        .locator('.painel-exemplo iu-nav-rail [aria-label="Relatórios"]')
        .getAttribute('aria-current');
      if (ariaCurrent !== 'page') {
        falhas.push(`nav lateral → "Relatórios": esperava aria-current="page" no item, achei "${ariaCurrent}"`);
      }

      // volta pro painel pro resto do roteiro
      await page.locator('.painel-exemplo iu-nav-rail [aria-label="Painel"]').click();
      await page.waitForTimeout(150);
    }

    // ── 2. Abas só por teclado ────────────────────────────────────────────
    const achouAba = await tabAte(page, (i) => i.tag === 'MD-PRIMARY-TAB');
    if (!achouAba) {
      falhas.push('teclado: não achei nenhum md-primary-tab via Tab em 40 passos');
    } else {
      // Escopado a `.painel-exemplo__conteudo`: o box de código embaixo
      // mostra o template-fonte inteiro (os 2 ramos do @if) como texto, e
      // contém "Atividade recente" sempre — não é o conteúdo renderizado.
      const conteudo = page.locator('.painel-exemplo__conteudo');
      const antesCartoes = await conteudo.locator('iu-card').count();

      // Ativação manual (mesmo contrato de tools/gerar-teclado-vitrine.mjs
      // #tabs): seta → só move o foco, Enter confirma a seleção.
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(150);
      const cartoesAposSeta = await conteudo.locator('iu-card').count();
      if (cartoesAposSeta !== antesCartoes) {
        falhas.push(`abas: ArrowRight sozinho já mudou o conteúdo — esperava só mover o foco (ativação manual)`);
      }

      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);

      const depoisCartoes = await conteudo.locator('iu-card').count();
      const temAtividade = await conteudo.getByText('Atividade recente').count();
      if (antesCartoes === 0 || depoisCartoes !== 0 || temAtividade === 0) {
        falhas.push(
          `abas: seta + Enter não trocou pra "Atividade" como esperado (cartões antes=${antesCartoes}, depois=${depoisCartoes}, "Atividade recente" encontrado=${temAtividade > 0})`,
        );
      }
    }

    // ── 3. Barra inferior só por teclado (360px) ─────────────────────────
    await page.setViewportSize({ width: 360, height: 800 });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.painel-exemplo__shell', { timeout: 15000 });

    const achouConfigBottombar = await tabAte(
      page,
      (i) => i.tag === 'BUTTON' && i.text.includes('Configurações'),
      60,
    );
    if (!achouConfigBottombar) {
      falhas.push('teclado (360px): não achei o botão "Configurações" da barra inferior via Tab em 60 passos');
    } else {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);

      const mock = await page.locator('.painel-exemplo iu-empty-state').count();
      if (mock !== 1) falhas.push(`barra inferior → "Configurações": esperava iu-empty-state de mock, achei ${mock}`);

      const botaoAtivo = await page
        .locator('.painel-exemplo__bottombar-item')
        .filter({ hasText: 'Configurações' })
        .getAttribute('aria-current');
      if (botaoAtivo !== 'page') {
        falhas.push(`barra inferior → "Configurações": esperava aria-current="page" no botão, achei "${botaoAtivo}"`);
      }
    }

    // ── 4. Troca lateral/barra em 360px e 1280px ─────────────────────────
    const visivel360 = await page.evaluate(() => {
      const rail = document.querySelector('.painel-exemplo iu-nav-rail');
      const bar = document.querySelector('.painel-exemplo__bottombar');
      return {
        railOculto: !rail || getComputedStyle(rail).display === 'none',
        barVisivel: !!bar && getComputedStyle(bar).display !== 'none',
      };
    });
    if (!visivel360.railOculto || !visivel360.barVisivel) {
      falhas.push(
        `360px: esperava nav lateral oculto + barra inferior visível, achei railOculto=${visivel360.railOculto} barVisivel=${visivel360.barVisivel}`,
      );
    }

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.painel-exemplo__shell', { timeout: 15000 });
    const visivel1280 = await page.evaluate(() => {
      const rail = document.querySelector('.painel-exemplo iu-nav-rail');
      const bar = document.querySelector('.painel-exemplo__bottombar');
      return {
        railVisivel: !!rail && getComputedStyle(rail).display !== 'none',
        barOculta: !bar || getComputedStyle(bar).display === 'none',
      };
    });
    if (!visivel1280.railVisivel || !visivel1280.barOculta) {
      falhas.push(
        `1280px: esperava nav lateral visível + barra inferior oculta, achei railVisivel=${visivel1280.railVisivel} barOculta=${visivel1280.barOculta}`,
      );
    }

    // ── 5. axe nos 2 temas ───────────────────────────────────────────────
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

    // ── 6. 360px sem overflow horizontal ─────────────────────────────────
    await page.setViewportSize({ width: 360, height: 800 });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('.painel-exemplo__shell', { timeout: 15000 });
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
    console.log(`teclado (nav lateral + abas + barra inferior): ${falhas.some((f) => f.includes('teclado') || f.includes('nav lateral') || f.includes('abas') || f.includes('barra inferior')) ? 'FALHOU' : 'OK'}`);
    console.log(`troca lateral/barra (360px/1280px): ${falhas.some((f) => f.includes('360px: esperava') || f.includes('1280px: esperava')) ? 'FALHOU' : 'OK'}`);
    console.log(`axe claro: ${claro.graves.length} violação(ões) grave(s), ${claro.total} no total`);
    console.log(`axe escuro: ${escuro.graves.length} violação(ões) grave(s), ${escuro.total} no total`);
    console.log(`360px sem overflow: ${overflow.scrollWidth <= overflow.clientWidth + 1 ? 'OK' : 'FALHOU'} (scrollWidth=${overflow.scrollWidth}, clientWidth=${overflow.clientWidth})`);

    if (falhas.length) {
      console.error(`\nFALHOU: ${falhas.length} problema(s):`);
      for (const f of falhas) console.error(`  - ${f}`);
      process.exitCode = 1;
      return;
    }
    console.log('\nPASSOU: nav lateral/barra inferior/abas alcançáveis só por teclado com aria-current certo, troca lateral/barra em 360px e 1280px, 0 violação axe grave/crítica nos 2 temas, 360px sem overflow.');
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
