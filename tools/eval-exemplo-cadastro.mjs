#!/usr/bin/env node
// Eval real (não fabricado) da página /exemplo-cadastro.
//
// Sobe `nx serve demo` (mesma mecânica de zero-serving de
// tools/gerar-selos-vitrine.mjs — mata o GRUPO do processo sempre, mesmo em
// erro) e, com um browser real (Playwright), confere ao vivo os critérios
// de aceite que nenhum teste jsdom cobre:
//
//   1. Fluxo só por teclado: Tab até "Enviar cadastro", Enter com o
//      formulário vazio → erro visível + foco no 1º campo inválido (Nome).
//      Preencher via teclado (Nome, Email, Select com setas, Checkbox com
//      espaço) e enviar de novo → tela de sucesso.
//   2. axe-core (@axe-core/playwright) contra a página, no tema claro e no
//      tema escuro (mesma classe `dark-theme` que o ThemeService aplica) —
//      zero violação de impacto serious/critical nos dois.
//   3. 360px de largura: sem overflow horizontal (scrollWidth <= viewport).
//
// Uso:
//   node tools/eval-exemplo-cadastro.mjs [--port 4359]
import { execSync, spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROUTE = '/exemplo-cadastro';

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

const IMPACTO_GRAVE = new Set(['serious', 'critical']);

async function rodarAxe(page, tema) {
  if (tema === 'dark') {
    await page.evaluate(() => document.documentElement.classList.add('dark-theme'));
  } else {
    await page.evaluate(() => document.documentElement.classList.remove('dark-theme'));
  }
  await page.waitForTimeout(150);

  const { default: AxeBuilder } = await import('@axe-core/playwright');
  const results = await new AxeBuilder({ page }).include('.cadastro-exemplo').analyze();
  const graves = results.violations.filter((v) => IMPACTO_GRAVE.has(v.impact));
  return { graves, total: results.violations.length };
}

async function focusedInfo(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    // Alguns rótulos (ex.: iu-checkbox) ficam num <label> irmão do controlo
    // focado, não dentro do próprio elemento — por isso também olhamos o
    // <label> ancestral mais próximo.
    const texto = (el?.textContent?.trim() || el?.closest('label')?.textContent?.trim() || '').slice(0, 60);
    return { tag: el?.tagName ?? null, text: texto };
  });
}

async function tabAteTexto(page, textoAlvo, maxTabs = 40) {
  for (let i = 0; i < maxTabs; i++) {
    const info = await focusedInfo(page);
    if (info.text?.includes(textoAlvo)) return true;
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
  let browserParaFechar;

  try {
    const up = await aguardarServidor(`http://localhost:${PORT}${ROUTE}`);
    if (!up) throw new Error(`servidor não respondeu em http://localhost:${PORT} a tempo`);

    const { chromium } = await import('@playwright/test');
    const browser = await chromium.launch();
    browserParaFechar = browser;
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`http://localhost:${PORT}${ROUTE}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.cadastro-exemplo__form', { timeout: 15000 });

    // ── 1a. Teclado: Tab até "Enviar cadastro", Enter com tudo vazio ──────
    const achouSubmit = await tabAteTexto(page, 'Enviar cadastro');
    if (!achouSubmit) {
      falhas.push('teclado: não achei o botão "Enviar cadastro" via Tab em 40 passos');
    } else {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(200);

      const erroNome = await page.locator('text=Nome é obrigatório.').count();
      if (erroNome === 0) falhas.push('submit vazio: mensagem "Nome é obrigatório." não apareceu visível');

      const focoAposSubmit = await page.evaluate(
        () => document.activeElement?.closest?.('iu-input')?.getAttribute('label') ?? document.activeElement?.tagName ?? null,
      );
      if (focoAposSubmit !== 'Nome completo') {
        falhas.push(`submit vazio: foco esperado no campo "Nome completo", achei "${focoAposSubmit}"`);
      }
    }

    // ── 1b. Teclado: preencher tudo e enviar de novo → sucesso ────────────
    await page.keyboard.type('Israel Lucena');
    await page.keyboard.press('Tab'); // → email
    await page.keyboard.type('israel@exemplo.com');
    await page.keyboard.press('Tab'); // → select Perfil
    await page.keyboard.press('Enter'); // abre o dropdown
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter'); // confirma a opção
    await page.waitForTimeout(100);

    const achouCheckbox = await tabAteTexto(page, 'Aceito ser contatado', 15);
    if (!achouCheckbox) {
      falhas.push('teclado: não achei o checkbox de termos via Tab depois do select');
    } else {
      await page.keyboard.press('Space');
    }

    const achouSubmit2 = await tabAteTexto(page, 'Enviar cadastro', 15);
    if (!achouSubmit2) {
      falhas.push('teclado: não achei "Enviar cadastro" de novo depois de preencher');
    } else {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(900); // envio simulado (600ms) + margem
      // Escopado a role=status — a caixa "Código" embaixo sempre mostra o
      // texto "Cadastro enviado!" como trecho copiável, então um
      // `text=` solto passa mesmo com o formulário quebrado (ngm3-defeito
      // -campo-de-texto-nao-chega-no-formulario: achava o snippet, nunca a
      // tela de sucesso real).
      const sucesso = await page.getByRole('status').filter({ hasText: 'Cadastro enviado!' }).count();
      if (sucesso === 0) falhas.push('fluxo preenchido: tela de sucesso (role=status) não apareceu depois do Enter');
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
    console.log(`teclado (vazio→erro+foco, preenchido→sucesso): ${falhas.some((f) => f.includes('teclado') || f.includes('submit') || f.includes('fluxo')) ? 'FALHOU' : 'OK'}`);
    console.log(`axe claro: ${claro.graves.length} violação(ões) grave(s), ${claro.total} no total`);
    console.log(`axe escuro: ${escuro.graves.length} violação(ões) grave(s), ${escuro.total} no total`);
    console.log(`360px sem overflow: ${overflow.scrollWidth <= overflow.clientWidth + 1 ? 'OK' : 'FALHOU'} (scrollWidth=${overflow.scrollWidth}, clientWidth=${overflow.clientWidth})`);

    if (falhas.length) {
      console.error(`\nFALHOU: ${falhas.length} problema(s):`);
      for (const f of falhas) console.error(`  - ${f}`);
      process.exitCode = 1;
      return;
    }
    console.log('\nPASSOU: fluxo só-teclado (erro+foco no vazio, sucesso no preenchido), 0 violação axe grave/crítica nos 2 temas, 360px sem overflow.');
  } catch (err) {
    console.error('FALHOU (erro inesperado):', err);
    process.exitCode = 1;
  } finally {
    // O browser nunca era fechado quando um passo lançava (só o
    // `await browser.close()` no fim do caminho feliz, dentro do try) —
    // o processo ficava pendurado (zero-serving) em qualquer falha.
    if (browserParaFechar) {
      await browserParaFechar.close().catch(() => {});
    }
    matarServidor(serverProc);
    try {
      execSync(`pkill -9 -f "nx serve demo --port ${PORT}"`, { stdio: 'ignore' });
    } catch {
      // sem processo sobrando, ok
    }
  }
}

main();
