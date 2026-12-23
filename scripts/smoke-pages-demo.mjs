#!/usr/bin/env node
// Smoke do estático do app `demo` tal como ficaria publicado no GitHub Pages:
// serve dist/apps/demo/browser sob um subpath (/<repo>/) e confere, com um
// browser real (Playwright), que a página inicial + rotas prerenderizadas
// carregam sem 404 de asset e sem erro de console.
//
// Uso: node scripts/smoke-pages-demo.mjs [--base=/ng-m3] [--dist=dist/apps/demo/browser]
import { createServer } from 'node:http';
import { readFile, stat, mkdtemp, cp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { lerRotasDaDemo } from './demo-routes.mjs';

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? true];
  }),
);

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const BASE = (args.base ?? '/ng-m3').replace(/\/+$/, '');
const DIST = path.resolve(REPO_ROOT, args.dist ?? 'dist/apps/demo/browser');

// Tirada de apps/demo/src/app/app.routes.ts — nunca escrita à mão (rota nova
// no router entra sozinha aqui; antes desta troca a lista ficou parada e
// perdeu /theme-guide quando essa rota foi adicionada).
const ROUTES = lerRotasDaDemo().map((r) => (r === '/' ? '/' : `${r}/`));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

async function buildStagingRoot() {
  const staging = await mkdtemp(path.join(tmpdir(), 'ngm3-pages-smoke-'));
  const target = path.join(staging, BASE.replace(/^\//, ''));
  await cp(DIST, target, { recursive: true });
  // GitHub Pages precisa de index.html literal em cada pasta; o build SSR
  // com hidratação gera index.csr.html na raiz em vez de index.html.
  const rootIndex = path.join(target, 'index.html');
  if (
    !(await stat(rootIndex).catch(() => null)) &&
    (await stat(path.join(target, 'index.csr.html')).catch(() => null))
  ) {
    await cp(path.join(target, 'index.csr.html'), rootIndex);
  }
  return staging;
}

function startServer(root) {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      let filePath = path.join(root, decodeURIComponent(url.pathname));
      let st = await stat(filePath).catch(() => null);
      if (st?.isDirectory()) {
        filePath = path.join(filePath, 'index.html');
        st = await stat(filePath).catch(() => null);
      }
      if (!st) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const body = await readFile(filePath);
      res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] ?? 'application/octet-stream' });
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

async function main() {
  const staging = await buildStagingRoot();
  const server = await startServer(staging);
  const port = server.address().port;
  const browser = await chromium.launch();

  const failures = [];
  try {
    for (const route of ROUTES) {
      const url = `http://127.0.0.1:${port}${BASE}${route}`;
      const page = await browser.newPage();
      const consoleErrors = [];
      const failedRequests = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('requestfailed', (req) => failedRequests.push(req.url()));
      page.on('response', (resp) => {
        if (resp.status() >= 400) failedRequests.push(`${resp.status()} ${resp.url()}`);
      });

      const resp = await page.goto(url, { waitUntil: 'networkidle', timeout: 15_000 });
      await page.waitForTimeout(300);
      const bodyText = await page.locator('body').innerText().catch(() => '');

      if (!resp || !resp.ok()) {
        failures.push(`${route}: documento principal respondeu ${resp?.status()}`);
      }
      if (bodyText.trim().length < 20) {
        failures.push(`${route}: conteúdo visivelmente vazio (${bodyText.trim().length} chars)`);
      }
      if (consoleErrors.length) {
        failures.push(`${route}: ${consoleErrors.length} erro(s) de console: ${consoleErrors.join(' | ')}`);
      }
      if (failedRequests.length) {
        failures.push(`${route}: ${failedRequests.length} request(s) com erro: ${failedRequests.join(' | ')}`);
      }
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
    await rm(staging, { recursive: true, force: true });
  }

  const total = ROUTES.length;
  const ok = total - new Set(failures.map((f) => f.split(':')[0])).size;
  console.log(`smoke-pages-demo: ${ok}/${total} rotas ok (base=${BASE})`);
  if (failures.length) {
    console.error('FALHOU:');
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log('PASSOU: página inicial + rotas prerenderizadas servidas sem 404 de asset e sem erro de console.');
}

main().catch((err) => {
  console.error('FALHOU (erro inesperado):', err);
  process.exit(1);
});
