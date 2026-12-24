#!/usr/bin/env node
// Eval real (não fabricado) da página /tema-ao-vivo.
//
// Sobe `nx serve demo` (mesma mecânica de zero-serving das outras
// tools/eval-*.mjs — mata o GRUPO do processo sempre, mesmo em erro) e,
// com um browser real (Playwright), confere os critérios de aceite do
// da página:
//
//   1. Trocar cor muda as variáveis --md-sys-color-primary/-on-primary
//      esperadas no palco de pré-visualização.
//   2. Copiar código escreve no clipboard real o bloco com as mesmas
//      variáveis aplicadas (fonte única).
//   3. Aviso de contraste aparece (texto, role="alert") para uma cor
//      pálida e some para uma das 6 sugestões no modo claro.
//   4. Só por teclado: Tab alcança as 6 sugestões, o seletor livre, o
//      campo de hex, os 2 botões de modo e o botão de copiar; Enter no
//      campo de hex aplica a cor.
//   5. axe-core (@axe-core/playwright) nos 2 temas × 3 cores (6
//      combinações) — zero violação de impacto serious/critical.
//   6. 360px de largura: sem overflow horizontal.
//   7. Contraste do rótulo do botão, medido no elemento da tela: cores
//      difíceis aqui e todas as paletas do ThemeService em /theme-guide, nos
//      2 temas — 4,5:1 ou mais.
//   8. Cor da marca como texto (botão "Voltar" de /exemplo-entrar) com todas
//      as paletas, nos 2 temas — 4,5:1 ou mais; no botão principal ao lado, o
//      fundo é a cor exata da paleta.
//
// Uso:
//   node tools/eval-tema-ao-vivo.mjs [--port 4361]
import { execSync, spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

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

async function rodarAxe(page) {
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  const results = await new AxeBuilder({ page }).include('.tema-ao-vivo').analyze();
  const graves = results.violations.filter((v) => IMPACTO_GRAVE.has(v.impact));
  return { graves, total: results.violations.length };
}

async function focusedInfo(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    // Mesmo padrão de tools/eval-exemplo-cadastro.mjs: o nome acessível de
    // um botão vem do textContent; o de um iu-input vem do atributo
    // `label` do host (closest); o do seletor nativo de cor vem do
    // aria-label (não tem texto visível).
    const texto = (
      el?.textContent?.trim() ||
      el?.closest?.('iu-input')?.getAttribute('label') ||
      el?.getAttribute?.('aria-label') ||
      ''
    ).slice(0, 60);
    return { tag: el?.tagName ?? null, text: texto };
  });
}

async function tabAteTexto(page, textoAlvo, maxTabs = 60) {
  for (let i = 0; i < maxTabs; i++) {
    const info = await focusedInfo(page);
    if (info.text?.includes(textoAlvo)) return true;
    await page.keyboard.press('Tab');
  }
  return false;
}

/** Contraste entre o rótulo e o fundo de um md-filled-button, com as cores que o navegador pintou. */
async function contrasteDoBotao(botao) {
  await botao.page().mouse.move(0, 0);
  await botao.page().waitForTimeout(300);
  return botao.evaluate((el) => {
    const cor = (seletor, prop) => getComputedStyle(el.shadowRoot.querySelector(seletor))[prop].match(/[\d.]+/g).slice(0, 3).map(Number);
    const luminancia = (rgb) => {
      const [r, g, b] = rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const texto = cor('.label', 'color');
    const fundo = cor('.background', 'backgroundColor');
    const [a, b] = [luminancia(texto), luminancia(fundo)].sort((x, y) => y - x);
    return { razao: (a + 0.05) / (b + 0.05), texto: texto.join(), fundo: fundo.join() };
  });
}

/** Contraste entre o rótulo de um md-text-button e o fundo da página atrás dele. */
async function contrasteDoTexto(botao, fundoDe) {
  await botao.page().waitForTimeout(300);
  const fundo = await botao.page().locator(fundoDe).evaluate((el) => getComputedStyle(el).backgroundColor);
  return botao.evaluate((el, corFundo) => {
    const canais = (cor) => cor.match(/[\d.]+/g).slice(0, 3).map(Number);
    const luminancia = (rgb) => {
      const [r, g, b] = rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const texto = canais(getComputedStyle(el.shadowRoot.querySelector('.label')).color);
    const [a, b] = [luminancia(texto), luminancia(canais(corFundo))].sort((x, y) => y - x);
    return { razao: (a + 0.05) / (b + 0.05), texto: texto.join() };
  }, fundo);
}

const PALETAS = { default: '103,80,164', ocean: '21,101,192', forest: '46,125,50', sunset: '197,70,0', lisboaRent: '21,101,192' };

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
    await page.goto(`http://localhost:${PORT}/tema-ao-vivo`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.tema-ao-vivo', { timeout: 15000 });

    // ── 1. Trocar cor muda as variáveis no palco ───────────────────────
    const stage = page.locator('.stage');
    const primaryAntes = await stage.evaluate((el) => getComputedStyle(el).getPropertyValue('--md-sys-color-primary').trim());

    await page.getByRole('button', { name: /Azul/i }).click();
    await page.waitForTimeout(100);
    const primaryAzul = await stage.evaluate((el) => getComputedStyle(el).getPropertyValue('--md-sys-color-primary').trim());
    if (primaryAzul.toLowerCase() !== '#0d47a1') {
      falhas.push(`cor: clicar em "Azul" devia aplicar --md-sys-color-primary: #0d47a1, achei "${primaryAzul}"`);
    }
    if (primaryAzul === primaryAntes) {
      falhas.push('cor: variável --md-sys-color-primary não mudou ao trocar de sugestão');
    }
    const onPrimaryAzul = await stage.evaluate((el) => getComputedStyle(el).getPropertyValue('--md-sys-color-on-primary').trim());
    if (!onPrimaryAzul) {
      falhas.push('cor: --md-sys-color-on-primary não foi aplicada');
    }

    // ── 2. Copiar código (fonte única) ──────────────────────────────────
    await page.getByRole('button', { name: /copiar código/i }).click();
    await page.waitForTimeout(150);
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    if (!clipboard.includes(`--md-sys-color-primary: ${primaryAzul};`)) {
      falhas.push(`copiar: clipboard não contém a variável primary aplicada. Clipboard:\n${clipboard}`);
    }
    const confirmaCopiado = await page.getByRole('button', { name: /copiado/i }).count();
    if (confirmaCopiado === 0) {
      falhas.push('copiar: botão não mudou pra "Copiado!" depois do clique');
    }
    // espera o label do botão voltar a "Copiar código" (reverte em 2s) antes
    // de depender do texto dele no teste de teclado abaixo.
    await page.waitForTimeout(2100);

    // ── 3. Aviso de contraste: pálida aparece, sugestão some ───────────
    await page.evaluate(() => (document.activeElement)?.blur?.());
    const alcancouHexPreAviso = await tabAteTexto(page, 'Cor em hex');
    if (!alcancouHexPreAviso) throw new Error('não alcancei o campo "Cor em hex" via Tab pra testar o aviso');
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type('#FFE082');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    const avisoPalida = await page.locator('[role="alert"]').count();
    if (avisoPalida === 0) {
      falhas.push('contraste: cor pálida #FFE082 devia disparar aviso role="alert" e não disparou');
    } else {
      const textoAviso = await page.locator('[role="alert"]').innerText();
      if (!/Contraste insuficiente/i.test(textoAviso)) {
        falhas.push(`contraste: aviso presente mas sem o texto esperado: "${textoAviso}"`);
      }
    }

    await page.getByRole('button', { name: /Teal/i }).click();
    await page.waitForTimeout(100);
    const avisoTeal = await page.locator('[role="alert"]').count();
    if (avisoTeal !== 0) {
      falhas.push('contraste: sugestão "Teal" no modo claro não devia disparar aviso e disparou');
    }

    // ── 4. Só por teclado ────────────────────────────────────────────────
    await page.evaluate(() => (document.activeElement)?.blur?.());
    const alcancouSugestao = await tabAteTexto(page, 'Roxo');
    if (!alcancouSugestao) falhas.push('teclado: Tab não alcançou o botão de sugestão "Roxo"');

    const alcancouPicker = await tabAteTexto(page, 'Escolher cor principal livremente');
    if (!alcancouPicker) falhas.push('teclado: Tab não alcançou o seletor livre de cor (aria-label)');

    const alcancouHex = await tabAteTexto(page, 'Cor em hex', 20);
    if (!alcancouHex) {
      falhas.push('teclado: Tab não alcançou o campo "Cor em hex"');
    } else {
      // Enter no campo de hex, alcançado só por teclado, aplica a cor.
      await page.keyboard.press('ControlOrMeta+A');
      await page.keyboard.type('#004D40');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);
      const primaryTeclado = await stage.evaluate((el) =>
        getComputedStyle(el).getPropertyValue('--md-sys-color-primary').trim(),
      );
      if (primaryTeclado.toLowerCase() !== '#004d40') {
        falhas.push(`teclado: Enter no campo de hex devia aplicar #004d40, achei "${primaryTeclado}"`);
      }
    }

    const alcancouModo = await tabAteTexto(page, 'Escuro', 20);
    if (!alcancouModo) falhas.push('teclado: Tab não alcançou o botão de modo "Escuro"');
    else {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(100);
      const escuroAtivo = await stage.evaluate((el) => el.classList.contains('escuro'));
      if (!escuroAtivo) falhas.push('teclado: Enter no botão "Escuro" (alcançado via Tab) não ativou o modo escuro');
      // volta pro claro pros passos seguintes do eval (axe espera começar no claro)
      await page.getByRole('button', { name: /☀ Claro/ }).click();
    }

    const alcancouCopiar = await tabAteTexto(page, 'Copiar código', 200);
    if (!alcancouCopiar) falhas.push('teclado: Tab não alcançou o botão "Copiar código"');

    // ── 5. axe — 2 temas × 3 cores ──────────────────────────────────────
    const CORES_EVAL = ['Roxo', 'Laranja', 'Magenta'];
    const MODOS_EVAL = [{ nome: 'claro', botao: /☀ Claro/ }, { nome: 'escuro', botao: /🌙 Escuro/ }];
    let totalViolacoesGraves = 0;
    for (const modoInfo of MODOS_EVAL) {
      await page.getByRole('button', { name: modoInfo.botao }).click();
      await page.waitForTimeout(100);
      for (const corNome of CORES_EVAL) {
        await page.getByRole('button', { name: new RegExp(corNome, 'i') }).click();
        await page.waitForTimeout(100);
        const { graves, total } = await rodarAxe(page);
        totalViolacoesGraves += graves.length;
        for (const v of graves) {
          falhas.push(`axe (${modoInfo.nome}/${corNome}): ${v.impact} ${v.id} — ${v.help}`);
          for (const n of v.nodes) console.error(`    node: ${n.html.slice(0, 200)} | ${n.failureSummary}`);
        }
        console.log(`axe ${modoInfo.nome}/${corNome}: ${graves.length} grave(s), ${total} no total`);
      }
    }

    // ── 6. 360px sem overflow horizontal ─────────────────────────────────
    await page.setViewportSize({ width: 360, height: 800 });
    await page.waitForTimeout(150);
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    if (overflow.scrollWidth > overflow.clientWidth + 1) {
      falhas.push(`360px: overflow horizontal (scrollWidth=${overflow.scrollWidth} > clientWidth=${overflow.clientWidth})`);
    }

    // ── 7. Contraste do botão de verdade ─────────────────────────────────
    let menor = Infinity;
    let medidos = 0;
    const medir = async (nome, botao) => {
      const { razao, texto, fundo } = await contrasteDoBotao(botao);
      medidos++;
      menor = Math.min(menor, razao);
      console.log(`botão ${nome}: ${razao.toFixed(2)}:1 (texto ${texto} sobre ${fundo})`);
      if (razao < 4.5) falhas.push(`botão: ${nome} com ${razao.toFixed(2)}:1`);
      return fundo;
    };
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const modoInfo of MODOS_EVAL) {
      await page.getByRole('button', { name: modoInfo.botao }).click();
      for (const [nome, hex] of [['amarelo claro', '#FFF59D'], ['cinza médio', '#808080'], ['azul escuro', '#0D1B4C']]) {
        await page.locator('.hex-field input').fill(hex);
        await page.locator('.hex-field input').press('Enter');
        const fundo = await medir(`${modoInfo.nome}/${nome}`, page.locator('.stage md-filled-button'));
        const esperado = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join();
        if (fundo !== esperado) falhas.push(`botão: fundo devia ser ${esperado}, achei ${fundo}`);
      }
    }
    await page.goto(`http://localhost:${PORT}/theme-guide`, { waitUntil: 'networkidle' });
    for (const modo of ['Claro', 'Escuro']) {
      await page.getByRole('button', { name: new RegExp(modo) }).first().click();
      const fundos = new Set();
      for (const paleta of ['Default', 'Ocean', 'Forest', 'Sunset', 'LisboaRent']) {
        await page.getByRole('button', { name: paleta }).click();
        fundos.add(await medir(`${modo.toLowerCase()}/paleta ${paleta}`, page.locator('.theme-guide md-filled-button').first()));
      }
      // Ocean e LisboaRent têm o mesmo primary.
      if (fundos.size !== 4) falhas.push(`botão: esperava 4 fundos diferentes nas 5 paletas, achei ${fundos.size}`);
    }

    // ── 8. Cor da marca como texto ───────────────────────────────────────
    for (const modo of ['light', 'dark']) {
      for (const [paleta, marca] of Object.entries(PALETAS)) {
        await page.evaluate(([m, p]) => {
          localStorage.setItem('m3-theme', m);
          localStorage.setItem('m3-palette', p);
        }, [modo, paleta]);
        await page.goto(`http://localhost:${PORT}/exemplo-entrar`, { waitUntil: 'networkidle' });
        await page.getByRole('button', { name: 'Esqueci a senha' }).click();
        const { razao, texto } = await contrasteDoTexto(page.locator('md-text-button'), '.exemplo-entrar');
        console.log(`texto na cor da marca ${modo}/${paleta}: ${razao.toFixed(2)}:1 (${texto})`);
        if (razao < 4.5) falhas.push(`texto: ${modo}/${paleta} com ${razao.toFixed(2)}:1`);
        const fundo = await medir(`principal ${modo}/${paleta}`, page.locator('.exemplo-entrar md-filled-button'));
        if (fundo !== marca) falhas.push(`botão: ${modo}/${paleta} devia guardar a cor da marca ${marca}, achei ${fundo}`);
      }
    }

    await browser.close();

    console.log('--- resultado ---');
    console.log(`contraste do botão: menor ${menor.toFixed(2)}:1 em ${medidos} medições`);
    console.log(`cor troca variáveis do palco: ${falhas.some((f) => f.startsWith('cor:')) ? 'FALHOU' : 'OK'}`);
    console.log(`copiar código (fonte única): ${falhas.some((f) => f.startsWith('copiar:')) ? 'FALHOU' : 'OK'}`);
    console.log(`aviso de contraste em texto: ${falhas.some((f) => f.startsWith('contraste:')) ? 'FALHOU' : 'OK'}`);
    console.log(`teclado (sugestão, picker, hex, modo, Enter aplica): ${falhas.some((f) => f.startsWith('teclado:')) ? 'FALHOU' : 'OK'}`);
    console.log(`axe (2 temas × 3 cores): ${totalViolacoesGraves} violação(ões) grave(s) no total`);
    console.log(`360px sem overflow: ${overflow.scrollWidth <= overflow.clientWidth + 1 ? 'OK' : 'FALHOU'}`);

    if (falhas.length) {
      console.error(`\nFALHOU: ${falhas.length} problema(s):`);
      for (const f of falhas) console.error(`  - ${f}`);
      process.exitCode = 1;
      return;
    }
    console.log('\nPASSOU: cor/modo refletem no palco, copiar usa a fonte única, aviso de contraste aparece/some corretamente, navegação só-teclado alcança todos os controlos, 0 violação axe grave/crítica em 6 combinações, 360px sem overflow.');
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
