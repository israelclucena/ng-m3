#!/usr/bin/env node
// Gera apps/demo/src/app/showcase/showcase-selos.generated.ts a partir de
// dados reais do repo — nenhum selo é escrito à mão no componente.
//
// Para cada item da vitrine (SHOWCASE_ITEMS, id === nome do diretório do
// componente: libs/core/<id>/src/lib/<id> quando ele é um entry point próprio,
// senão libs/core/src/lib/components/<id>):
//   - temTeste:   existe *.spec.ts no diretório do componente
//   - temExemplo: existe *.stories.ts no diretório do componente (demo real
//                 usado no Storybook, não o snippet de código da própria
//                 vitrine)
//   - passaAxe / violacoesAxe: axe-core (via @axe-core/playwright) rodado
//     de verdade contra a seção `#<id>` da página /showcase, servida por
//     `nx serve demo` nesta mesma execução — UMA VEZ no tema claro e OUTRA
//     com a classe `dark-theme` ligada em <html> (mesma classe que o
//     ThemeService aplica; ver tema-vitrine-dark-theme mais abaixo).
//     `passaAxe` é true só se os DOIS temas derem zero violação
//     série/crítica; `violacoesAxe` é a soma (qualquer impacto, os dois
//     temas) só para contexto/depuração.
//
// Este script é também o TESTE automatizado de acessibilidade da vitrine:
// termina com exit(1) se qualquer componente tiver violação axe de
// impacto "serious"/"critical" em claro OU escuro (zero violação
// séria/crítica do axe por componente nos 2 temas).
//
// Uso:
//   node tools/gerar-selos-vitrine.mjs [--port 4358] [--skip-axe]
//
// Zero-serving: sobe `nx serve demo`, espera health-check, roda o axe por
// componente, e mata o servidor (grupo do processo) antes de sair — sempre,
// mesmo em erro (--skip-axe pula essa parte inteira, útil pra iterar rápido
// na parte de fs — mas aí não há garantia nenhuma, só escreve passaAxe=null).
import { execSync, spawn } from 'node:child_process';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const diretoriosPossiveis = (id) => [
  join(ROOT, 'libs/core', id, 'src/lib', id),
  join(ROOT, 'libs/core/src/lib/components', id),
];
const OUT_FILE = join(
  ROOT,
  'apps/demo/src/app/showcase/showcase-selos.generated.ts',
);
const SHOWCASE_URL_PATH = '/showcase';

const args = process.argv.slice(2);
const portIdx = args.indexOf('--port');
const PORT = portIdx >= 0 ? args[portIdx + 1] : '4358';
const SKIP_AXE = args.includes('--skip-axe');

// Mesma lista de ids que apps/demo/src/app/showcase/showcase.ts exporta em
// SHOWCASE_ITEMS. Mantida aqui como lista simples (não importa o .ts, pra
// este script não depender de build/ts-node) — se a vitrine ganhar/perder
// um componente, atualizar esta lista junto.
const SHOWCASE_IDS = [
  'button',
  'icon-button',
  'card',
  'checkbox',
  'switch',
  'input',
  'select',
  'tabs',
  'chip',
  'list',
  'dialog',
];

function computarFsSelos(id) {
  // Diretório sumido é erro, não selo falso: sem isto, mover um componente
  // de pasta o marcaria como "sem teste" em silêncio.
  const dir = diretoriosPossiveis(id).find((d) => existsSync(d));
  if (!dir) throw new Error(`componente "${id}" não encontrado em libs/core`);
  const arquivos = readdirSync(dir);
  return {
    temTeste: arquivos.some((f) => f.endsWith('.spec.ts')),
    temExemplo: arquivos.some((f) => f.endsWith('.stories.ts')),
  };
}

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

const IMPACTO_GRAVE = new Set(['serious', 'critical']);

/**
 * Roda o axe por componente num tema (claro: nada a fazer; escuro: liga a
 * classe `dark-theme` em <html>, mesma classe que ThemeService aplica —
 * ver apps/demo/src/styles.scss `:root.dark-theme`). Retorna, por id, as
 * violações "serious"/"critical" (as que importam pro selo) e o total
 * (qualquer impacto, só pra log/depuração).
 */
async function rodarAxePorTema(page, ids, tema) {
  if (tema === 'dark') {
    await page.evaluate(() => document.documentElement.classList.add('dark-theme'));
    await page.waitForTimeout(150);
  } else {
    await page.evaluate(() => document.documentElement.classList.remove('dark-theme'));
    await page.waitForTimeout(150);
  }

  const { default: AxeBuilder } = await import('@axe-core/playwright');
  const resultado = {};
  for (const id of ids) {
    const results = await new AxeBuilder({ page }).include(`#${id}`).analyze();
    const graves = results.violations.filter((v) => IMPACTO_GRAVE.has(v.impact));
    resultado[id] = {
      violacoesGraves: graves.map((v) => ({ id: v.id, impact: v.impact, help: v.help })),
      totalViolacoes: results.violations.length,
    };
  }
  return resultado;
}

async function rodarAxePorItem(ids, baseUrl) {
  const { chromium } = await import('@playwright/test');
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${baseUrl}${SHOWCASE_URL_PATH}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.showcase-item', { timeout: 15000 });

  const claro = await rodarAxePorTema(page, ids, 'light');
  const escuro = await rodarAxePorTema(page, ids, 'dark');
  await browser.close();

  const resultado = {};
  for (const id of ids) {
    const gravesClaro = claro[id].violacoesGraves;
    const gravesEscuro = escuro[id].violacoesGraves;
    resultado[id] = {
      passaAxe: gravesClaro.length === 0 && gravesEscuro.length === 0,
      violacoesAxe: claro[id].totalViolacoes + escuro[id].totalViolacoes,
      violacoesGravesClaro: gravesClaro,
      violacoesGravesEscuro: gravesEscuro,
    };
  }
  return resultado;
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
  const fsSelos = Object.fromEntries(SHOWCASE_IDS.map((id) => [id, computarFsSelos(id)]));

  let axeSelos = Object.fromEntries(
    SHOWCASE_IDS.map((id) => [id, { passaAxe: null, violacoesAxe: null }]),
  );

  if (!SKIP_AXE) {
    const serverProc = spawn(
      'npx',
      ['nx', 'serve', 'demo', '--port', PORT],
      { cwd: ROOT, detached: true, stdio: 'ignore' },
    );
    try {
      const up = await aguardarServidor(`http://localhost:${PORT}${SHOWCASE_URL_PATH}`);
      if (!up) {
        throw new Error(`servidor não respondeu em http://localhost:${PORT} a tempo`);
      }
      axeSelos = await rodarAxePorItem(SHOWCASE_IDS, `http://localhost:${PORT}`);
    } finally {
      matarServidor(serverProc);
      try {
        execSync(`pkill -9 -f "nx serve demo --port ${PORT}"`, { stdio: 'ignore' });
      } catch {
        // sem processo sobrando, ok
      }
    }
  }

  const geradoEm = new Date().toISOString();
  const linhas = SHOWCASE_IDS.map((id) => {
    const fs = fsSelos[id];
    const axe = axeSelos[id];
    return `  ${JSON.stringify(id)}: { temTeste: ${fs.temTeste}, temExemplo: ${fs.temExemplo}, passaAxe: ${axe.passaAxe}, violacoesAxe: ${axe.violacoesAxe} },`;
  });

  const conteudo = `// GERADO por tools/gerar-selos-vitrine.mjs — não editar à mão.
// Para regenerar: node tools/gerar-selos-vitrine.mjs
// Última geração: ${geradoEm}
//
// Cada selo vem de dados reais do repo (arquivo .spec.ts/.stories.ts
// existe no diretório do componente; axe-core rodado contra a seção do
// componente na /showcase servida de verdade) — nenhum valor aqui é
// digitado à mão por componente.
export interface SeloComponente {
  readonly temTeste: boolean;
  readonly temExemplo: boolean;
  readonly passaAxe: boolean | null;
  readonly violacoesAxe: number | null;
}

export const SHOWCASE_SELOS: Readonly<Record<string, SeloComponente>> = {
${linhas.join('\n')}
};
`;

  writeFileSync(OUT_FILE, conteudo);
  console.log(`escrito: ${OUT_FILE}`);

  const falhas = [];
  for (const id of SHOWCASE_IDS) {
    const axe = axeSelos[id];
    console.log(
      `  ${id}: temTeste=${fsSelos[id].temTeste} temExemplo=${fsSelos[id].temExemplo} passaAxe=${axe.passaAxe} violacoesAxe=${axe.violacoesAxe}`,
    );
    for (const v of axe.violacoesGravesClaro ?? []) falhas.push(`${id} (claro): ${v.impact} ${v.id} — ${v.help}`);
    for (const v of axe.violacoesGravesEscuro ?? []) falhas.push(`${id} (escuro): ${v.impact} ${v.id} — ${v.help}`);
  }

  if (!SKIP_AXE) {
    if (falhas.length) {
      console.error(`\nFALHOU: ${falhas.length} violação(ões) axe de impacto serious/critical:`);
      for (const f of falhas) console.error(`  - ${f}`);
      process.exit(1);
    }
    console.log(
      `\nPASSOU: 0 violação serious/critical do axe em ${SHOWCASE_IDS.length} componentes, nos 2 temas (claro e escuro).`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
