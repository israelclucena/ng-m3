#!/usr/bin/env node
// Eval real (não fabricado) de acessibilidade de TODAS as rotas da demo —
// card "acessibilidade conferida em todas as páginas". Até aqui cada página
// nova testava só a si mesma (tools/eval-<pagina>.mjs); este script percorre
// a lista de rotas tirada de apps/demo/src/app/app.routes.ts (via
// scripts/demo-routes.mjs — nenhuma lista escrita à mão) e por rota confere,
// nos 2 temas (claro/escuro) e nas 2 larguras (360px mobile / 1280px
// desktop):
//
//   1. axe-core (@axe-core/playwright) na página inteira — 0 violação de
//      impacto serious/critical.
//   2. sem rolagem horizontal (scrollWidth <= clientWidth).
//   3. exatamente 1 <h1> no documento.
//   4. foco visível no 1º elemento focável (1º Tab a partir do topo): algo
//      recebe foco, é visível (bounding box > 0) e bate :focus-visible.
//
// Sobe `nx serve demo` uma vez (mesma mecânica de zero-serving dos outros
// evals — mata o GRUPO do processo sempre, mesmo em erro).
//
// Uso:
//   node tools/eval-a11y-todas-as-rotas.mjs [--port 4370]
import { execSync, spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerRotasDaDemo } from '../scripts/demo-routes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROUTES = lerRotasDaDemo();
const VIEWPORTS = [
  { label: '360px', width: 360, height: 800 },
  { label: '1280px', width: 1280, height: 800 },
];
const TEMAS = ['light', 'dark'];
const IMPACTO_GRAVE = new Set(['serious', 'critical']);

const args = process.argv.slice(2);
const portIdx = args.indexOf('--port');
const PORT = portIdx >= 0 ? args[portIdx + 1] : '4370';

async function aguardarServidor(url, tentativas = 100) {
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

async function aplicarTema(page, tema) {
  if (tema === 'dark') {
    await page.evaluate(() => document.documentElement.classList.add('dark-theme'));
  } else {
    await page.evaluate(() => document.documentElement.classList.remove('dark-theme'));
  }
  await page.waitForTimeout(150);
}

async function rodarAxe(page) {
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations.filter((v) => IMPACTO_GRAVE.has(v.impact));
}

async function checarOverflow(page) {
  return page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
}

async function checarH1(page) {
  return page.locator('h1').count();
}

async function checarFocoVisivel(page) {
  await page.evaluate(() => {
    const ativo = document.activeElement;
    if (ativo instanceof HTMLElement) ativo.blur();
  });
  await page.keyboard.press('Tab');
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    const rect = el.getBoundingClientRect();
    return {
      tag: el.tagName,
      visivel: rect.width > 0 && rect.height > 0,
      focusVisible: el.matches(':focus-visible'),
    };
  });
}

async function main() {
  const falhas = [];
  const tabela = []; // { route, h1: 'OK'|detalhe, overflow: 'OK'|detalhe, foco: 'OK'|detalhe, axe: 'OK'|'N violações' }
  const serverProc = spawn('npx', ['nx', 'serve', 'demo', '--port', PORT], {
    cwd: ROOT,
    detached: true,
    stdio: 'ignore',
    // NX_DAEMON=false: evita fila atrás do daemon nx compartilhado do
    // workspace quando outro processo (ex.: outro build/teste em paralelo)
    // já está ocupando-o — cada chamada fica autossuficiente.
    env: { ...process.env, NX_DAEMON: 'false' },
  });

  try {
    const up = await aguardarServidor(`http://localhost:${PORT}/`);
    if (!up) throw new Error(`servidor não respondeu em http://localhost:${PORT} a tempo`);

    const { chromium } = await import('@playwright/test');
    const browser = await chromium.launch();

    for (const route of ROUTES) {
      const linha = { route, h1: 'OK', overflow: 'OK', foco: 'OK', axe: 'OK' };
      // AxeBuilder exige página criada a partir de um context explícito
      // (browser.newPage() direto dá "Please use browser.newContext()").
      const context = await browser.newContext();
      const page = await context.newPage();
      try {
        await page.goto(`http://localhost:${PORT}${route}`, { waitUntil: 'networkidle', timeout: 20_000 });
        await page.waitForFunction(() => document.querySelector('h1') !== null, { timeout: 15_000 }).catch(() => {});

        for (const vp of VIEWPORTS) {
          await page.setViewportSize({ width: vp.width, height: vp.height });
          await page.waitForTimeout(100);

          const foco = await checarFocoVisivel(page);
          if (!foco) {
            const msg = `${route} @ ${vp.label}: nenhum elemento recebeu foco no 1º Tab`;
            falhas.push(msg);
            linha.foco = 'FALHOU (sem foco)';
          } else if (!foco.visivel) {
            const msg = `${route} @ ${vp.label}: 1º elemento focado (${foco.tag}) com tamanho 0 (invisível)`;
            falhas.push(msg);
            linha.foco = `FALHOU (${foco.tag} invisível)`;
          } else if (!foco.focusVisible) {
            const msg = `${route} @ ${vp.label}: 1º elemento focado (${foco.tag}) sem indicador de foco (:focus-visible não bate)`;
            falhas.push(msg);
            linha.foco = `FALHOU (${foco.tag} sem indicador)`;
          }

          for (const tema of TEMAS) {
            await aplicarTema(page, tema);

            const h1Count = await checarH1(page);
            if (h1Count !== 1) {
              const msg = `${route} @ ${vp.label}/${tema}: esperava 1 <h1>, achei ${h1Count}`;
              falhas.push(msg);
              linha.h1 = `FALHOU (${h1Count})`;
            }

            const overflow = await checarOverflow(page);
            if (overflow.scrollWidth > overflow.clientWidth + 1) {
              const msg = `${route} @ ${vp.label}/${tema}: rolagem horizontal (scrollWidth=${overflow.scrollWidth} > clientWidth=${overflow.clientWidth})`;
              falhas.push(msg);
              linha.overflow = `FALHOU (${overflow.scrollWidth}>${overflow.clientWidth})`;
            }

            const graves = await rodarAxe(page);
            if (graves.length) {
              for (const v of graves) {
                falhas.push(`${route} @ ${vp.label}/${tema}: axe ${v.impact} ${v.id} — ${v.help}`);
                for (const n of v.nodes) console.error(`    node: ${n.html.slice(0, 200)} | ${n.failureSummary}`);
              }
              linha.axe = `FALHOU (${graves.length} violação(ões))`;
            }
          }
        }
      } catch (err) {
        falhas.push(`${route}: erro inesperado — ${err}`);
        linha.h1 = linha.overflow = linha.foco = linha.axe = 'ERRO';
      } finally {
        await context.close();
      }
      tabela.push(linha);
    }

    await browser.close();

    console.log('--- tabela: rota x resultado ---');
    console.log('rota | h1 | overflow | foco | axe');
    for (const l of tabela) {
      console.log(`${l.route} | ${l.h1} | ${l.overflow} | ${l.foco} | ${l.axe}`);
    }

    console.log(`\n--- resultado ---`);
    console.log(`rotas conferidas: ${tabela.length} (de apps/demo/src/app/app.routes.ts)`);
    console.log(`falhas: ${falhas.length}`);

    if (falhas.length) {
      console.error(`\nFALHOU: ${falhas.length} problema(s):`);
      for (const f of falhas) console.error(`  - ${f}`);
      process.exitCode = 1;
      return;
    }
    console.log(
      `\nPASSOU: ${tabela.length}/${tabela.length} rotas sem violação axe grave/crítica, sem overflow horizontal, 1 só <h1>, foco visível no 1º Tab — nos 2 temas e nas 2 larguras.`,
    );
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
