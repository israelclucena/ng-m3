#!/usr/bin/env node
// Eval real (não fabricado) da página /exemplo-formulario-etapas.
//
// Sobe `nx serve demo` (mesma mecânica de zero-serving de
// tools/gerar-selos-vitrine.mjs — mata o GRUPO do processo sempre, mesmo em
// erro) e, com um browser real (Playwright), confere ao vivo os critérios
// de aceite que nenhum teste jsdom cobre:
//
//   1. Caminho feliz só por teclado: preencher as 2 etapas, chegar na
//      revisão e enviar com sucesso.
//   2. Erro em cada etapa: avançar vazio não sai da etapa, mostra erro
//      visível e move o foco pro 1º campo inválido.
//   3. Voltar preserva o que foi digitado nas 2 etapas.
//   4. Leitor de tela: a região aria-live anuncia "Etapa X de 3: <nome>" a
//      cada troca de etapa.
//   5. axe-core (@axe-core/playwright) contra a página, no tema claro e no
//      tema escuro — zero violação de impacto serious/critical nos dois.
//   6. 360px de largura: sem overflow horizontal.
//
// Uso:
//   node tools/eval-exemplo-formulario-etapas.mjs [--port 4368]
import { execSync, spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROUTE = '/exemplo-formulario-etapas';

const args = process.argv.slice(2);
const portIdx = args.indexOf('--port');
const PORT = portIdx >= 0 ? args[portIdx + 1] : '4368';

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
  const results = await new AxeBuilder({ page }).include('.formulario-etapas-exemplo').analyze();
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

async function tabAteTexto(page, textoAlvo, maxTabs = 40) {
  for (let i = 0; i < maxTabs; i++) {
    const info = await focusedInfo(page);
    if (info.text?.includes(textoAlvo)) return true;
    await page.keyboard.press('Tab');
  }
  return false;
}

async function anuncioEtapa(page) {
  return page.evaluate(() => {
    const regioes = Array.from(document.querySelectorAll('[aria-live]'));
    const comTexto = regioes.find((r) => r.textContent?.includes('Etapa'));
    return comTexto?.textContent?.trim() ?? '';
  });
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
    await page.waitForSelector('.formulario-etapas-exemplo__form', { timeout: 15000 });

    // ── 1. Teclado: avançar com a etapa 1 vazia → erro visível + foco no 1º campo ──
    const achouAvancar1 = await tabAteTexto(page, 'Avançar');
    if (!achouAvancar1) {
      falhas.push('teclado: não achei o botão "Avançar" via Tab na etapa 1');
    } else {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(200);

      const erroNome = await page.locator('text=Nome é obrigatório.').count();
      if (erroNome === 0) falhas.push('etapa 1 vazia: mensagem "Nome é obrigatório." não apareceu visível');

      const focoAposAvancar = await page.evaluate(
        () => document.activeElement?.closest?.('iu-input')?.getAttribute('label') ?? document.activeElement?.tagName ?? null,
      );
      if (focoAposAvancar !== 'Nome completo') {
        falhas.push(`etapa 1 vazia: foco esperado no campo "Nome completo", achei "${focoAposAvancar}"`);
      }

      const etapaAindaUm = await page.locator('.formulario-etapas-exemplo__etapa h2:has-text("Dados pessoais")').count();
      if (etapaAindaUm === 0) falhas.push('etapa 1 vazia: avançou mesmo com erro (não ficou em "Dados pessoais")');
    }

    // ── 2. Preencher etapa 1 via teclado e avançar ───────────────────────
    await page.keyboard.type('Israel Lucena');
    await page.keyboard.press('Tab'); // → email
    await page.keyboard.type('israel@exemplo.com');

    const achouAvancar1b = await tabAteTexto(page, 'Avançar', 10);
    if (!achouAvancar1b) {
      falhas.push('teclado: não achei "Avançar" de novo depois de preencher a etapa 1');
    } else {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
    }

    const chegouEtapa2 = await page.locator('.formulario-etapas-exemplo__etapa h2:has-text("Endereço")').count();
    if (chegouEtapa2 === 0) falhas.push('etapa 1 preenchida: não avançou pra "Endereço"');

    const anuncio2 = await anuncioEtapa(page);
    if (!anuncio2.includes('Etapa 2 de 3')) {
      falhas.push(`leitor de tela: esperava anúncio com "Etapa 2 de 3", achei "${anuncio2}"`);
    }

    // ── 3. Avançar com a etapa 2 vazia → erro, sem sair da etapa ─────────
    const achouAvancar2vazio = await tabAteTexto(page, 'Avançar', 10);
    if (achouAvancar2vazio) {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(200);
      const erroCidade = await page.locator('text=Cidade é obrigatória.').count();
      if (erroCidade === 0) falhas.push('etapa 2 vazia: mensagem "Cidade é obrigatória." não apareceu visível');
      const aindaEtapa2 = await page.locator('.formulario-etapas-exemplo__etapa h2:has-text("Endereço")').count();
      if (aindaEtapa2 === 0) falhas.push('etapa 2 vazia: avançou mesmo com erro (não ficou em "Endereço")');

      // O <md-outlined-text-field> expõe o rótulo só como atributo (não
      // como texto filho), então tabAteTexto('Cidade') nunca bate; checamos
      // o foco do jeito que a etapa 1 já checava para "Nome completo".
      const focoAposAvancar2 = await page.evaluate(
        () => document.activeElement?.closest?.('iu-input')?.getAttribute('label') ?? document.activeElement?.tagName ?? null,
      );
      if (focoAposAvancar2 !== 'Cidade') {
        falhas.push(`etapa 2 vazia: foco esperado no campo "Cidade", achei "${focoAposAvancar2}"`);
      }
    } else {
      falhas.push('teclado: não achei "Avançar" na etapa 2 vazia');
    }

    // ── 4. Preencher etapa 2 via teclado (select com setas) e avançar ────
    // Foco já está em "Cidade" (auto-foco no 1º campo inválido, checado
    // acima) — digitar direto, sem procurar o campo de novo por texto.
    await page.keyboard.type('Lisboa');
    await page.keyboard.press('Tab'); // → select Estado
    await page.keyboard.press('Enter'); // abre o dropdown
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter'); // confirma a opção

    const achouAvancar2 = await tabAteTexto(page, 'Avançar', 10);
    if (achouAvancar2) {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
    } else {
      falhas.push('teclado: não achei "Avançar" depois de preencher a etapa 2');
    }

    const chegouRevisao = await page.locator('.formulario-etapas-exemplo__etapa h2:has-text("Revisão")').count();
    if (chegouRevisao === 0) falhas.push('etapa 2 preenchida: não chegou na "Revisão"');

    const resumoTexto = await page.locator('.formulario-etapas-exemplo__resumo').innerText().catch(() => '');
    if (!resumoTexto.includes('Israel Lucena') || !resumoTexto.includes('Lisboa')) {
      falhas.push(`revisão: resumo não contém os dados digitados (achei: ${resumoTexto.slice(0, 200)})`);
    }

    // ── 5. Voltar preserva os dados das 2 etapas ─────────────────────────
    // getByRole (nome acessível), não `button:has-text()`: o texto de
    // <iu-button> é projetado dentro do shadow DOM do <md-filled-button>/
    // <md-text-button>, e o seletor CSS `button` (sem atalho de role) não
    // resolve esse texto distribuído por slot — fica sempre em 0 matches.
    await page.getByRole('button', { name: 'Voltar' }).click({ timeout: 5000 }).catch(() =>
      falhas.push('voltar: não achei o botão "Voltar" clicável na revisão'),
    );
    await page.waitForTimeout(150);
    // page.evaluate(() => document.querySelector(...)) nunca alcança o
    // <input> real: ele vive dentro do shadow DOM do <md-outlined-text-field>,
    // que `document.querySelector` de JS puro não atravessa. O locator do
    // Playwright atravessa shadow DOM sozinho.
    const valorCidade = await page
      .locator('.formulario-etapas-exemplo__etapa iu-input input')
      .first()
      .inputValue()
      .catch(() => null);
    if (valorCidade !== 'Lisboa') {
      falhas.push(`voltar: campo "Cidade" deveria manter "Lisboa", achei "${valorCidade}"`);
    }
    await page.getByRole('button', { name: 'Voltar' }).click({ timeout: 5000 }).catch(() =>
      falhas.push('voltar: não achei o 2º botão "Voltar" clicável na etapa 2'),
    );
    await page.waitForTimeout(150);
    const nomeAposVoltar = await page
      .locator('.formulario-etapas-exemplo__etapa iu-input input')
      .first()
      .inputValue()
      .catch(() => null);
    if (nomeAposVoltar !== 'Israel Lucena') {
      falhas.push(`voltar: campo "Nome completo" deveria manter "Israel Lucena", achei "${nomeAposVoltar}"`);
    }
    const anuncio1 = await anuncioEtapa(page);
    if (!anuncio1.includes('Etapa 1 de 3')) {
      falhas.push(`leitor de tela: esperava anúncio com "Etapa 1 de 3" depois de voltar 2x, achei "${anuncio1}"`);
    }

    // ── 6. Avançar de novo até a revisão e enviar — resultado "erro" ────
    await page.getByRole('button', { name: 'Avançar' }).click();
    await page.waitForTimeout(150);
    await page.getByRole('button', { name: 'Avançar' }).click();
    await page.waitForTimeout(150);
    const chegouRevisaoDeNovo = await page.locator('.formulario-etapas-exemplo__etapa h2:has-text("Revisão")').count();
    if (chegouRevisaoDeNovo === 0) falhas.push('voltar+avançar: não chegou de novo na "Revisão" com os dados preservados');

    await page.click('text=Erro');
    // Mesmo motivo do getByRole acima: o atributo `type` de <iu-button> não
    // chega a virar `type="submit"` no <button> nativo dentro do shadow DOM
    // do <md-filled-button>, então o seletor de atributo nunca casa.
    await page.getByRole('button', { name: 'Enviar' }).click();
    await page.waitForTimeout(900); // envio simulado (600ms) + margem
    const alertaErro = await page.locator('[role="alert"]:has-text("Não foi possível enviar")').count();
    if (alertaErro === 0) falhas.push('envio simulado "erro": alerta de erro não apareceu');

    // ── 7. Tentar de novo com resultado "sucesso" ────────────────────────
    await page.click('text=Sucesso');
    await page.getByRole('button', { name: 'Enviar' }).click();
    await page.waitForTimeout(900);
    // Escopado a role=status — a caixa "Código" embaixo sempre mostra o
    // texto "Cadastro enviado!" como trecho copiável, então um `text=`
    // solto passa mesmo com o formulário quebrado (achava o snippet,
    // nunca a tela de sucesso real).
    const telaSucesso = await page.getByRole('status').filter({ hasText: 'Cadastro enviado!' }).count();
    if (telaSucesso === 0) falhas.push('envio simulado "sucesso": tela de sucesso (role=status) não apareceu depois do erro');

    // ── 8. axe nos 2 temas ─────────────────────────────────────────────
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

    // ── 9. 360px sem overflow horizontal ─────────────────────────────────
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
    console.log(`teclado (erro+foco por etapa, voltar preserva, revisão+envio sucesso/erro): ${falhas.some((f) => f.includes('etapa') || f.includes('voltar') || f.includes('teclado') || f.includes('envio') || f.includes('revisão') || f.includes('avançou')) ? 'FALHOU' : 'OK'}`);
    console.log(`leitor de tela (aria-live anuncia a etapa): ${falhas.some((f) => f.includes('leitor de tela')) ? 'FALHOU' : 'OK'}`);
    console.log(`axe claro: ${claro.graves.length} violação(ões) grave(s), ${claro.total} no total`);
    console.log(`axe escuro: ${escuro.graves.length} violação(ões) grave(s), ${escuro.total} no total`);
    console.log(`360px sem overflow: ${overflow.scrollWidth <= overflow.clientWidth + 1 ? 'OK' : 'FALHOU'} (scrollWidth=${overflow.scrollWidth}, clientWidth=${overflow.clientWidth})`);

    if (falhas.length) {
      console.error(`\nFALHOU: ${falhas.length} problema(s):`);
      for (const f of falhas) console.error(`  - ${f}`);
      process.exitCode = 1;
      return;
    }
    console.log('\nPASSOU: fluxo em 3 etapas (erro+foco por etapa, voltar preserva dados, revisão com sucesso/erro simulados), aria-live anuncia a etapa, 0 violação axe grave/crítica nos 2 temas, 360px sem overflow.');
  } catch (err) {
    console.error('FALHOU (erro inesperado):', err);
    process.exitCode = 1;
  } finally {
    // O browser nunca era fechado quando um passo lançava (só o `await
    // browser.close()` no fim do caminho feliz, dentro do try) — o
    // processo ficava pendurado (zero-serving) em qualquer falha.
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
