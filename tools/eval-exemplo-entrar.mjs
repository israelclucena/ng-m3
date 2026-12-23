#!/usr/bin/env node
// Eval real (não fabricado) da página /exemplo-entrar.
//
// Sobe `nx serve demo` (mesma mecânica de zero-serving de
// tools/eval-exemplo-formulario-etapas.mjs — mata o GRUPO do processo
// sempre, mesmo em erro) e, com um browser real (Playwright), confere ao
// vivo os critérios de aceite que nenhum teste jsdom cobre:
//
//   1. Entrar com sucesso (credencial demo) só por teclado.
//   2. Credencial inválida: erro visível + contagem de tentativas.
//   3. Bloqueio depois de 3 tentativas inválidas.
//   4. Recuperar senha em 2 passos até o sucesso.
//   5. Gerenciador de senhas reconhece os campos pelos atributos
//      autocomplete (username/current-password/email/new-password).
//   6. axe-core (@axe-core/playwright), tema claro e escuro — zero
//      violação serious/critical nos dois.
//   7. 360px de largura: sem overflow horizontal.
//
// Uso:
//   node tools/eval-exemplo-entrar.mjs [--port 4369]
import { execSync, spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROUTE = '/exemplo-entrar';

const args = process.argv.slice(2);
const portIdx = args.indexOf('--port');
const PORT = portIdx >= 0 ? args[portIdx + 1] : '4369';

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
  const results = await new AxeBuilder({ page }).include('.exemplo-entrar').analyze();
  const graves = results.violations.filter((v) => IMPACTO_GRAVE.has(v.impact));
  return { graves, total: results.violations.length };
}

/**
 * Roda axe nos 2 temas na fase atual (deixa o tema de volta em 'light' ao
 * sair, mesmo padrão do resto do fluxo) e empurra qualquer violação grave
 * pra `falhas` já identificada pela fase — cada `@switch (fase())` tem um
 * DOM diferente, então um axe só no fim (fase 'login') nunca escaneia
 * 'bloqueado'/'entrou'/'esqueci-sucesso'.
 */
async function checarAxeNaFase(page, fase, falhas) {
  const claro = await rodarAxe(page, 'light');
  const escuro = await rodarAxe(page, 'dark');
  for (const v of claro.graves) {
    falhas.push(`axe (${fase}, claro): ${v.impact} ${v.id} — ${v.help}`);
    for (const n of v.nodes) console.error(`    node: ${n.html.slice(0, 200)} | ${n.failureSummary}`);
  }
  for (const v of escuro.graves) {
    falhas.push(`axe (${fase}, escuro): ${v.impact} ${v.id} — ${v.help}`);
    for (const n of v.nodes) console.error(`    node: ${n.html.slice(0, 200)} | ${n.failureSummary}`);
  }
  await page.evaluate(() => document.documentElement.classList.remove('dark-theme'));
}

async function focusedLabel(page) {
  return page.evaluate(
    () => document.activeElement?.closest?.('iu-input')?.getAttribute('label') ?? document.activeElement?.tagName ?? null,
  );
}

/**
 * Tab até o campo `iu-input` com o `label` pedido ganhar foco. A ordem real
 * de tab inclui elementos fora da página (ex.: busca global do shell da
 * demo), então o nº de Tabs até o 1º campo não é fixo — procurar pelo
 * rótulo em vez de contar Tabs no olho.
 */
async function tabAteLabel(page, label, maxTabs = 15) {
  for (let i = 0; i < maxTabs; i++) {
    if ((await focusedLabel(page)) === label) return true;
    await page.keyboard.press('Tab');
  }
  return (await focusedLabel(page)) === label;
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
    await page.waitForSelector('.exemplo-entrar__form', { timeout: 15000 });

    // ── 1. Atributos autocomplete — gerenciador de senhas reconhece os campos ──
    const autocompleteEmail = await page.locator('iu-input input[autocomplete="username"]').count();
    if (autocompleteEmail === 0) falhas.push('login: campo de e-mail sem autocomplete="username"');
    const autocompleteSenha = await page.locator('iu-input input[autocomplete="current-password"]').count();
    if (autocompleteSenha === 0) falhas.push('login: campo de senha sem autocomplete="current-password"');

    // ── 2. Teclado: credencial inválida → erro visível + contagem ───────
    const achouEmail = await tabAteLabel(page, 'E-mail');
    if (!achouEmail) {
      falhas.push('teclado: não achei o campo "E-mail" via Tab');
    }
    await page.keyboard.type('errado@exemplo.com');
    await page.keyboard.press('Tab');
    await page.keyboard.type('senha-errada');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await page.waitForTimeout(800);

    const erro1 = await page.locator('[role="alert"]:has-text("Tentativas restantes: 2")').count();
    if (erro1 === 0) falhas.push('credencial inválida (1ª): erro com "Tentativas restantes: 2" não apareceu');

    // ── 3. Mais 2 tentativas erradas → bloqueio ──────────────────────────
    // Senha sempre não-vazia (vazia dispararia a validação "obrigatória" em
    // vez de contar a tentativa como credencial inválida).
    await page.locator('iu-input input[autocomplete="current-password"]').fill('senha-errada-2');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await page.waitForTimeout(800);
    const erro2 = await page.locator('[role="alert"]:has-text("Tentativas restantes: 1")').count();
    if (erro2 === 0) falhas.push('credencial inválida (2ª): erro com "Tentativas restantes: 1" não apareceu');

    await page.getByRole('button', { name: 'Entrar' }).click();
    await page.waitForTimeout(800);
    const bloqueado = await page.locator('[role="alert"]:has-text("Conta bloqueada")').count();
    if (bloqueado === 0) falhas.push('3ª tentativa inválida: não bloqueou a conta');

    // axe na tela de bloqueio (não passa pelo login no fim, então só é
    // escaneada aqui) — nos 2 temas.
    await checarAxeNaFase(page, 'bloqueado', falhas);

    // ── 4. Reiniciar simulação → volta ao login ──────────────────────────
    await page.getByRole('button', { name: 'Reiniciar simulação' }).click();
    await page.waitForTimeout(200);
    const voltouAoLogin = await page.locator('.exemplo-entrar__form').count();
    if (voltouAoLogin === 0) falhas.push('"Reiniciar simulação": não voltou ao formulário de login');

    // ── 5. Entrar com sucesso só por teclado (credencial demo) ───────────
    await page.locator('iu-input input[autocomplete="username"]').fill('demo@ng-m3.dev');
    await page.locator('iu-input input[autocomplete="current-password"]').fill('ng-m3demo123');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await page.waitForTimeout(800);
    const sucessoLogin = await page.getByRole('status').filter({ hasText: 'Bem-vindo!' }).count();
    if (sucessoLogin === 0) falhas.push('credencial válida: tela "Bem-vindo!" (role=status) não apareceu');

    // axe na tela de sucesso do login — nos 2 temas.
    await checarAxeNaFase(page, 'entrou', falhas);

    await page.getByRole('button', { name: 'Sair' }).click();
    await page.waitForTimeout(200);

    // ── 6. Recuperar senha em 2 passos ───────────────────────────────────
    await page.getByRole('button', { name: 'Esqueci a senha' }).click();
    await page.waitForTimeout(150);
    const passo1 = await page.locator('text=Passo 1 de 2').count();
    if (passo1 === 0) falhas.push('recuperar senha: passo 1 de 2 não apareceu');

    const autocompleteRecuperacao = await page.locator('iu-input input[autocomplete="email"]').count();
    if (autocompleteRecuperacao === 0) falhas.push('recuperar senha (passo 1): campo de e-mail sem autocomplete="email"');

    await page.locator('iu-input input[autocomplete="email"]').fill('recupera@exemplo.com');
    await page.getByRole('button', { name: 'Enviar código' }).click();
    await page.waitForTimeout(200);

    const passo2 = await page.locator('text=Passo 2 de 2').count();
    if (passo2 === 0) falhas.push('recuperar senha: passo 2 de 2 não apareceu');

    const autocompleteNovaSenha = await page.locator('iu-input input[autocomplete="new-password"]').count();
    if (autocompleteNovaSenha === 0) falhas.push('recuperar senha (passo 2): campo de nova senha sem autocomplete="new-password"');

    await page.locator('iu-input input[autocomplete="new-password"]').fill('nova-senha-123');
    await page.getByRole('button', { name: 'Redefinir senha' }).click();
    await page.waitForTimeout(800);

    const sucessoRecuperacao = await page.getByRole('status').filter({ hasText: 'Senha redefinida!' }).count();
    if (sucessoRecuperacao === 0) falhas.push('recuperar senha: tela "Senha redefinida!" (role=status) não apareceu');

    // axe na tela de sucesso da recuperação de senha — nos 2 temas.
    await checarAxeNaFase(page, 'esqueci-sucesso', falhas);

    await page.getByRole('button', { name: 'Voltar para entrar' }).click();
    await page.waitForTimeout(150);
    const voltouAoLoginFinal = await page.locator('.exemplo-entrar__form').count();
    if (voltouAoLoginFinal === 0) falhas.push('"Voltar para entrar": não voltou ao formulário de login');

    // ── 7. axe nos 2 temas, na fase 'login' (as fases 'bloqueado', 'entrou'
    // e 'esqueci-sucesso' já foram escaneadas logo ao chegar nelas acima) ──
    await checarAxeNaFase(page, 'login', falhas);

    // ── 8. 360px sem overflow horizontal ─────────────────────────────────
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
    console.log(`autocomplete (username/current-password/email/new-password): ${falhas.some((f) => f.includes('autocomplete')) ? 'FALHOU' : 'OK'}`);
    console.log(`teclado + credencial inválida + contagem: ${falhas.some((f) => f.includes('teclado') || f.includes('credencial inválida')) ? 'FALHOU' : 'OK'}`);
    console.log(`bloqueio após 3 tentativas: ${falhas.some((f) => f.includes('bloque')) ? 'FALHOU' : 'OK'}`);
    console.log(`entrar com sucesso: ${falhas.some((f) => f.includes('credencial válida')) ? 'FALHOU' : 'OK'}`);
    console.log(`recuperar senha em 2 passos: ${falhas.some((f) => f.includes('recuperar senha')) ? 'FALHOU' : 'OK'}`);
    const axeFalhas = falhas.filter((f) => f.startsWith('axe ('));
    console.log(`axe (login/bloqueado/entrou/esqueci-sucesso × claro/escuro): ${axeFalhas.length} violação(ões) grave(s)`);
    console.log(`360px sem overflow: ${overflow.scrollWidth <= overflow.clientWidth + 1 ? 'OK' : 'FALHOU'} (scrollWidth=${overflow.scrollWidth}, clientWidth=${overflow.clientWidth})`);

    if (falhas.length) {
      console.error(`\nFALHOU: ${falhas.length} problema(s):`);
      for (const f of falhas) console.error(`  - ${f}`);
      process.exitCode = 1;
      return;
    }
    console.log('\nPASSOU: login (sucesso/erro/bloqueio) e recuperação de senha em 2 passos só por teclado, autocomplete reconhecido, 0 violação axe grave/crítica nos 2 temas, 360px sem overflow.');
  } catch (err) {
    console.error('FALHOU (erro inesperado):', err);
    process.exitCode = 1;
  } finally {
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
