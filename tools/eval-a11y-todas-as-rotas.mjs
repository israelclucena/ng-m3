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
// Builda `nx build demo --configuration=development` e serve o estático
// (prerenderizado) com um servidor HTTP in-process — em vez de `nx serve
// demo`: o serve é uma tarefa CONTÍNUA e o Nx trata esse alvo como lock
// global do workspace ("Waiting for demo:serve:development in another nx
// process"), então duas rodadas concorrentes (ex.: outro card mexendo na
// mesma demo ao mesmo tempo) travam uma na outra indefinidamente. Build é
// tarefa que termina — sem esse lock — e serve estático não deixa processo
// nenhum pendurado (servidor HTTP fecha no fim, dentro do mesmo processo
// node; zero-serving por construção).
//
// Uso:
//   node tools/eval-a11y-todas-as-rotas.mjs [--skip-build]
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerRotasDaDemo } from '../scripts/demo-routes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist/apps/demo/browser');
const ROUTES = lerRotasDaDemo();
const VIEWPORTS = [
  { label: '360px', width: 360, height: 800 },
  { label: '1280px', width: 1280, height: 800 },
];
const TEMAS = ['light', 'dark'];
const IMPACTO_GRAVE = new Set(['serious', 'critical']);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

const SKIP_BUILD = process.argv.includes('--skip-build');

function startServer(root) {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      let filePath = join(root, decodeURIComponent(url.pathname));
      let st = await stat(filePath).catch(() => null);
      if (st?.isDirectory()) {
        filePath = join(filePath, 'index.html');
        st = await stat(filePath).catch(() => null);
      }
      if (!st) {
        // fallback SPA: path desconhecido cai no shell (client-side routing)
        filePath = join(root, 'index.html');
        st = await stat(filePath).catch(() => null);
      }
      if (!st) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const body = await readFile(filePath);
      res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] ?? 'application/octet-stream' });
      res.end(body);
    } catch (err) {
      res.writeHead(500);
      res.end(String(err));
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function aplicarTema(page, tema) {
  // Páginas com ThemeService seguem a preferência do sistema e trocam também as
  // cores da marca; nas outras, a classe basta.
  await page.emulateMedia({ colorScheme: tema });
  await page.waitForTimeout(50);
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
    const topo = document.activeElement;
    if (!topo || topo === document.body) return null;
    // Material Web delega o foco real pro elemento dentro do shadow root
    // (ex.: <md-outlined-button> por fora, <button> dentro) — :focus-visible
    // só bate no elemento que de fato recebeu o foco, não no host custom
    // element. Desce pelos shadow roots até achar o elemento folha.
    let el = topo;
    while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
    const rect = el.getBoundingClientRect();
    return {
      tag: topo.tagName,
      visivel: rect.width > 0 && rect.height > 0,
      focusVisible: el.matches(':focus-visible'),
    };
  });
}

async function main() {
  const falhas = [];
  const tabela = []; // { route, h1: 'OK'|detalhe, overflow: 'OK'|detalhe, foco: 'OK'|detalhe, axe: 'OK'|'N violações' }

  if (!SKIP_BUILD) {
    console.log('buildando demo (development)...');
    execFileSync('npx', ['nx', 'build', 'demo', '--configuration=development'], {
      cwd: ROOT,
      stdio: 'inherit',
      env: { ...process.env, NX_DAEMON: 'false' },
    });
  }

  const distOk = await stat(join(DIST, 'index.html')).catch(() => null);
  if (!distOk) throw new Error(`build não gerou ${DIST}/index.html`);

  const server = await startServer(DIST);
  const port = server.address().port;

  try {
    const { chromium } = await import('@playwright/test');
    const browser = await chromium.launch();

    for (const route of ROUTES) {
      const linha = { route, h1: 'OK', overflow: 'OK', foco: 'OK', axe: 'OK' };
      // AxeBuilder exige página criada a partir de um context explícito
      // (browser.newPage() direto dá "Please use browser.newContext()").
      const context = await browser.newContext();
      const page = await context.newPage();
      try {
        await page.goto(`http://127.0.0.1:${port}${route === '/' ? '/' : route + '/'}`, {
          waitUntil: 'networkidle',
          timeout: 20_000,
        });
        await page.waitForFunction(() => document.querySelector('h1') !== null, { timeout: 15_000 }).catch(() => {});

        for (const vp of VIEWPORTS) {
          await page.setViewportSize({ width: vp.width, height: vp.height });
          await page.waitForTimeout(100);

          const foco = await checarFocoVisivel(page);
          if (!foco) {
            falhas.push(`${route} @ ${vp.label}: nenhum elemento recebeu foco no 1º Tab`);
            linha.foco = 'FALHOU (sem foco)';
          } else if (!foco.visivel) {
            falhas.push(`${route} @ ${vp.label}: 1º elemento focado (${foco.tag}) com tamanho 0 (invisível)`);
            linha.foco = `FALHOU (${foco.tag} invisível)`;
          } else if (!foco.focusVisible) {
            falhas.push(`${route} @ ${vp.label}: 1º elemento focado (${foco.tag}) sem indicador de foco (:focus-visible não bate)`);
            linha.foco = `FALHOU (${foco.tag} sem indicador)`;
          }

          for (const tema of TEMAS) {
            await aplicarTema(page, tema);

            const h1Count = await checarH1(page);
            if (h1Count !== 1) {
              falhas.push(`${route} @ ${vp.label}/${tema}: esperava 1 <h1>, achei ${h1Count}`);
              linha.h1 = `FALHOU (${h1Count})`;
            }

            const overflow = await checarOverflow(page);
            if (overflow.scrollWidth > overflow.clientWidth + 1) {
              falhas.push(
                `${route} @ ${vp.label}/${tema}: rolagem horizontal (scrollWidth=${overflow.scrollWidth} > clientWidth=${overflow.clientWidth})`,
              );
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
    server.close();
  }
}

main().catch((err) => {
  console.error('FALHOU (erro inesperado):', err);
  process.exitCode = 1;
});
