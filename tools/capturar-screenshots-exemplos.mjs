#!/usr/bin/env node
// Gera os prints claro/escuro dos 5 exemplos (cadastro/lista/painel/
// configurações/formulário em etapas) pro README.
//
// Sobe `nx serve demo` (zero-serving: mata o GRUPO ao fim, mesmo em erro),
// abre cada rota com um browser real (Playwright), clica no botão real de
// alternar tema (.theme-btn — mesmo ThemeService da lib, nada simulado) e
// salva o print em docs/screenshots/<rota>-<tema>.png.
//
// Uso: node tools/capturar-screenshots-exemplos.mjs [--port 4364]
import { execSync, spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'docs/screenshots');

const args = process.argv.slice(2);
const portIdx = args.indexOf('--port');
const PORT = portIdx >= 0 ? args[portIdx + 1] : '4364';

const PAGINAS = [
  { rota: '/exemplo-cadastro', nome: 'exemplo-cadastro', selector: '.cadastro-exemplo' },
  { rota: '/exemplo-lista', nome: 'exemplo-lista', selector: '.lista-exemplo' },
  { rota: '/exemplo-painel', nome: 'exemplo-painel', selector: '.painel-exemplo__shell' },
  { rota: '/exemplo-configuracoes', nome: 'exemplo-configuracoes', selector: '.configuracoes-exemplo' },
  { rota: '/exemplo-formulario-etapas', nome: 'exemplo-formulario-etapas', selector: '.formulario-etapas-exemplo' },
];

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

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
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
    const context = await browser.newContext({ viewport: { width: 1200, height: 900 } });
    const page = await context.newPage();

    for (const pagina of PAGINAS) {
      await page.goto(`http://localhost:${PORT}${pagina.rota}`, { waitUntil: 'networkidle' });
      await page.waitForSelector(pagina.selector, { timeout: 15000 });

      // Claro é o estado inicial de cada exemplo.
      await page.waitForTimeout(200);
      await page.screenshot({ path: join(OUT_DIR, `${pagina.nome}-claro.png`) });

      await page.click('.theme-btn');
      await page.waitForTimeout(250);
      await page.screenshot({ path: join(OUT_DIR, `${pagina.nome}-escuro.png`) });
    }

    await browser.close();
    console.log(`PASSOU: ${PAGINAS.length * 2} prints salvos em ${OUT_DIR}`);
  } finally {
    matarServidor(serverProc);
    try {
      execSync(`pkill -9 -f "nx serve demo --port ${PORT}"`, { stdio: 'ignore' });
    } catch {
      // sem processo sobrando, ok
    }
  }
}

main().catch((err) => {
  console.error('FALHOU (erro inesperado):', err);
  process.exitCode = 1;
});
