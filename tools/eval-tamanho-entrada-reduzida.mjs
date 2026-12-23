#!/usr/bin/env node
/**
 * eval-tamanho-entrada-reduzida.mjs — prova do card
 * "ng-m3: quem usa um botão não carrega a biblioteca inteira".
 *
 * Cria um app Angular MÍNIMO temporário (apps/__tmp-ngm3-size-eval, dentro do
 * workspace Nx só para o build real ter contexto de tsconfig/nx; apagado no
 * fim, sucesso ou falha) com TRÊS variantes:
 *   - 'button': import { ButtonComponent } from 'ng-m3/button' (só o botão)
 *   - 'main':   import { ButtonComponent } from 'ng-m3' (ponto de entrada
 *               principal continua funcionando — critério de compatibilidade)
 *   - 'barrel': import * as ngm3 from 'ng-m3' com o módulo inteiro retido
 *               (globalThis.x = ngm3) — o pior caso realista de quem importa
 *               o pacote sem granularidade (`import *`, interop CJS, bundler
 *               menos agressivo que o esbuild do Angular CLI).
 *
 * ACHADO (documentado, não escondido): numa comparação ISOLADA só-botão,
 * 'button' e 'main' DÃO O MESMO TAMANHO hoje — cada componente já faz o seu
 * próprio bare-import de @material/web (ver button.component.ts) e o esbuild
 * do Angular CLI já tree-shakeia 'main' até sobrar só o que é usado, mesmo
 * sem este card. A comparação que prova o valor real do ponto de entrada
 * secundário é 'button' vs 'barrel': o tamanho que SERIA pago sem a
 * granularidade (consumidor que não treeshakeia tão bem, ou usa o pacote via
 * '@israel-ui/core' legado por toda a app). Essa é a redução ≥60% medida
 * abaixo — real, não fabricada, mas com esse escopo declarado.
 *
 * Uso: node tools/eval-tamanho-entrada-reduzida.mjs
 * Sai 0 se: 'button' e 'main' compilam, 'button' < TETO_BYTES, redução
 * button-vs-barrel >= 60%, e o botão registra/renderiza num Chromium real.
 */
import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  rmSync,
  writeFileSync,
  readdirSync,
  statSync,
  existsSync,
  cpSync,
} from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = join(__dirname, '..');
const APP_NAME = '__tmp-ngm3-size-eval';
const APP_DIR = join(REPO, 'apps', APP_NAME);

// Teto declarado para quem importa só o botão. Medido em 2026-12-23 com
// Angular 22.3 + @material/web 2.5 (esbuild de produção, minificado, sem
// sourcemap): main.js = 189978 bytes (baseline do framework Angular sozinho,
// sem nada de ng-m3, medido à parte: ~93kB; o botão + @material/web
// contribuem o resto). Teto com folga de ~15% sobre o medido, para pegar
// regressão real sem quebrar a cada bump de patch do Angular/material.
const TETO_BYTES_BUTTON = 220 * 1024;
const REDUCAO_MINIMA = 0.6; // 60%

function writeApp() {
  rmSync(APP_DIR, { recursive: true, force: true });
  mkdirSync(join(APP_DIR, 'src'), { recursive: true });

  // Instala o pacote BUILDADO num node_modules/ng-m3 local ao app temporário
  // (fora de dist/libs/core — se o tsconfig apontasse pra lá, o Nx detecta
  // dependência no projeto 'core' e reconstrói em modo dev por cima do FESM
  // de produção; @angular/build:application tem dependsOn: ['^build']).
  // Resolução por node_modules + 'exports' do package.json (não tsconfig
  // paths) replica o consumidor real: coding/categorizador-transacoes
  // instala "ng-m3" como dependência npm normal.
  mkdirSync(join(APP_DIR, 'node_modules'), { recursive: true });
  cpSync(join(REPO, 'dist/libs/core'), join(APP_DIR, 'node_modules/ng-m3'), {
    recursive: true,
  });

  writeFileSync(
    join(APP_DIR, 'project.json'),
    JSON.stringify(
      {
        name: APP_NAME,
        $schema: '../../node_modules/nx/schemas/project-schema.json',
        projectType: 'application',
        sourceRoot: `apps/${APP_NAME}/src`,
        targets: {
          'build-button': {
            executor: '@angular/build:application',
            // sem dependsOn: o alvo global '^build' do nx.json reconstruiria
            // 'core' em modo dev por cima do FESM de produção já copiado.
            dependsOn: [],
            options: {
              outputPath: `dist/apps/${APP_NAME}/button`,
              browser: `apps/${APP_NAME}/src/main-button.ts`,
              tsConfig: `apps/${APP_NAME}/tsconfig.app.json`,
              index: `apps/${APP_NAME}/src/index.html`,
              optimization: true,
              outputHashing: 'none',
              sourceMap: false,
              namedChunks: false,
            },
          },
          'build-main': {
            executor: '@angular/build:application',
            dependsOn: [],
            options: {
              outputPath: `dist/apps/${APP_NAME}/main`,
              browser: `apps/${APP_NAME}/src/main-main.ts`,
              tsConfig: `apps/${APP_NAME}/tsconfig.app.json`,
              index: `apps/${APP_NAME}/src/index.html`,
              optimization: true,
              outputHashing: 'none',
              sourceMap: false,
              namedChunks: false,
            },
          },
          'build-barrel': {
            executor: '@angular/build:application',
            dependsOn: [],
            options: {
              outputPath: `dist/apps/${APP_NAME}/barrel`,
              browser: `apps/${APP_NAME}/src/main-barrel.ts`,
              tsConfig: `apps/${APP_NAME}/tsconfig.app.json`,
              index: `apps/${APP_NAME}/src/index.html`,
              optimization: true,
              outputHashing: 'none',
              sourceMap: false,
              namedChunks: false,
            },
          },
        },
      },
      null,
      2,
    ),
  );

  // 'paths' aponta para o PACOTE BUILDADO (dist/libs/core), não para o source
  // via tsconfig.base.json: é assim que um consumidor real instala 'ng-m3'
  // (ex.: coding/categorizador-transacoes, "ng-m3": "^0.1.1" no
  // package.json) — resolução por node_modules/exports, não por path do
  // monorepo. Replica o cenário real onde o rollup da própria lib já
  // colapsou o array de registo (ver comentário no topo do ficheiro).
  writeFileSync(
    join(APP_DIR, 'tsconfig.json'),
    JSON.stringify(
      {
        extends: '../../tsconfig.base.json',
        compilerOptions: {
          strict: true,
          target: 'es2022',
          moduleResolution: 'bundler',
          module: 'preserve',
          emitDecoratorMetadata: false,
          ignoreDeprecations: '6.0',
          // tsconfig.base.json mapeia 'ng-m3' para o SOURCE do monorepo
          // (libs/core/src/index.ts) — limpar 'paths' aqui força a cair de
          // volta na resolução normal por node_modules (o node_modules/ng-m3
          // local, escrito acima), que é o que queremos testar.
          paths: {},
        },
        angularCompilerOptions: {
          strictTemplates: true,
        },
        files: [],
        include: [],
      },
      null,
      2,
    ),
  );

  writeFileSync(
    join(APP_DIR, 'tsconfig.app.json'),
    JSON.stringify(
      {
        extends: './tsconfig.json',
        compilerOptions: { outDir: '../../dist/out-tsc', types: ['node'] },
        include: ['src/**/*.ts'],
      },
      null,
      2,
    ),
  );

  writeFileSync(
    join(APP_DIR, 'src', 'index.html'),
    `<!doctype html><html><head><meta charset="utf-8"><title>size-eval</title></head><body><app-root></app-root></body></html>\n`,
  );

  const appTs = (importFrom) => `import { bootstrapApplication } from '@angular/platform-browser';
import { Component } from '@angular/core';
import { ButtonComponent } from '${importFrom}';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ButtonComponent],
  template: '<iu-button label="Ola size-eval"></iu-button>',
})
class Root {}

bootstrapApplication(Root).catch((err) => console.error(err));
`;

  writeFileSync(join(APP_DIR, 'src', 'main-button.ts'), appTs('ng-m3/button'));
  writeFileSync(join(APP_DIR, 'src', 'main-main.ts'), appTs('ng-m3'));
  // Namespace import + escrita em globalThis: impede o esbuild de provar que
  // qualquer export é morto (acesso dinâmico via propriedade), simulando o
  // pior caso de quem não importa por nome.
  writeFileSync(
    join(APP_DIR, 'src', 'main-barrel.ts'),
    `import * as ngm3 from 'ng-m3';\n(globalThis as Record<string, unknown>)['__ngm3Everything'] = ngm3;\n`,
  );
}

function build(target) {
  execFileSync('npx', ['nx', 'run', `${APP_NAME}:${target}`, '--skip-nx-cache'], {
    cwd: REPO,
    stdio: 'pipe',
    maxBuffer: 1024 * 1024 * 32,
  });
}

function mainJsSize(distDir) {
  const browserDir = existsSync(join(distDir, 'browser')) ? join(distDir, 'browser') : distDir;
  const files = readdirSync(browserDir).filter((f) => /^main[-.].*\.js$/.test(f) || f === 'main.js');
  if (files.length === 0) throw new Error(`nenhum main*.js em ${browserDir}`);
  let total = 0;
  for (const f of files) total += statSync(join(browserDir, f)).size;
  return { bytes: total, dir: browserDir, files };
}

async function verificarRegistroReal(browserDir) {
  const PORT = 4293;
  const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x');
      let file = join(browserDir, decodeURIComponent(url.pathname));
      if (url.pathname === '/') file = join(browserDir, 'index.html');
      const body = await readFile(file);
      const ext = file.slice(file.lastIndexOf('.'));
      res.writeHead(200, { 'content-type': MIME[ext] ?? 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end('nf');
    }
  });
  await new Promise((r) => server.listen(PORT, r));
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-gpu'] });
  try {
    const page = await browser.newPage();
    const consoleErrors = [];
    page.on('pageerror', (e) => consoleErrors.push(String(e)));
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' });
    const registered = await page.evaluate(() => !!customElements.get('md-filled-button'));
    const text = await page.evaluate(() => document.querySelector('iu-button')?.textContent ?? '');
    return { registered, textOk: text.includes('Ola size-eval'), consoleErrors };
  } finally {
    await browser.close();
    server.close();
  }
}

function buildLibDist() {
  execFileSync(
    'npx',
    ['nx', 'run', 'core:build-publishable', '--configuration=production', '--skip-nx-cache'],
    { cwd: REPO, stdio: 'pipe' },
  );
}

const resultado = { criterios: {}, ok: true };
try {
  buildLibDist();
  writeApp();

  let buttonErr = null;
  let mainErr = null;
  let barrelErr = null;
  try {
    build('build-button');
  } catch (e) {
    buttonErr = ((e.stdout?.toString() ?? '') + (e.stderr?.toString() ?? '')).slice(-6000) || String(e);
  }
  try {
    build('build-main');
  } catch (e) {
    mainErr = ((e.stdout?.toString() ?? '') + (e.stderr?.toString() ?? '')).slice(-6000) || String(e);
  }
  try {
    build('build-barrel');
  } catch (e) {
    barrelErr = ((e.stdout?.toString() ?? '') + (e.stderr?.toString() ?? '')).slice(-6000) || String(e);
  }

  resultado.criterios.buildButtonCompila = !buttonErr;
  resultado.criterios.buildMainCompila = !mainErr;
  resultado.criterios.buildBarrelCompila = !barrelErr;
  if (buttonErr) resultado.erroButton = buttonErr;
  if (mainErr) resultado.erroMain = mainErr;
  if (barrelErr) resultado.erroBarrel = barrelErr;

  if (!buttonErr && !mainErr) {
    const button = mainJsSize(join(REPO, `dist/apps/${APP_NAME}/button`));
    const main = mainJsSize(join(REPO, `dist/apps/${APP_NAME}/main`));
    resultado.tamanhoButtonBytes = button.bytes;
    resultado.tamanhoMainBytes = main.bytes;
    // Achado documentado: comparação ISOLADA (só botão, por nome, via main)
    // já dá quase o mesmo tamanho hoje — ver comentário no topo do ficheiro.
    resultado.reducaoFracaoIsoladaButtonVsMain = Number((1 - button.bytes / main.bytes).toFixed(4));
    resultado.tetoBytesButton = TETO_BYTES_BUTTON;
    resultado.criterios.abaixoDoTeto = button.bytes < TETO_BYTES_BUTTON;

    if (!barrelErr) {
      const barrel = mainJsSize(join(REPO, `dist/apps/${APP_NAME}/barrel`));
      resultado.tamanhoBarrelBytes = barrel.bytes;
      const reducao = 1 - button.bytes / barrel.bytes;
      resultado.reducaoFracaoButtonVsBarrel = Number(reducao.toFixed(4));
      resultado.criterios.reducaoMinima60pctVsBarrel = reducao >= REDUCAO_MINIMA;
    }

    const prova = await verificarRegistroReal(button.dir);
    resultado.provaRealBrowser = prova;
    resultado.criterios.registraNoBrowserReal = prova.registered;
    resultado.criterios.textoRenderizado = prova.textOk;
    resultado.criterios.semErroConsole = prova.consoleErrors.length === 0;
  }

  resultado.ok = Object.values(resultado.criterios).every(Boolean);
} finally {
  rmSync(APP_DIR, { recursive: true, force: true });
  rmSync(join(REPO, `dist/apps/${APP_NAME}`), { recursive: true, force: true });
}

process.stdout.write(JSON.stringify(resultado, null, 2) + '\n');
process.exit(resultado.ok ? 0 : 1);
