#!/usr/bin/env node
/**
 * Testa o pacote como quem instala do npm:
 *   1. a tag do release bate com a versão do pacote (só com --tag)
 *   2. compila a biblioteca e gera dist/ng-m3-<versão>.tgz
 *   3. num app Angular 21, instalar o .tgz acusa conflito de peer
 *   4. num app Angular 22 novo, instala o .tgz sem forçar nada
 *   5. para `ng-m3`, `ng-m3/button`, `ng-m3/data-table` e `ng-m3/stepper`, um de
 *      cada vez: build de produção, abre no Chromium, confere os elementos do
 *      Material registrados e usa o componente
 *
 * O app fica numa pasta temporária fora do repositório, para nada resolver
 * pelo node_modules nem pelos `paths` do workspace.
 *
 * Uso: node scripts/check-package.mjs [--tag=v1.2.3] [--skip-build] [--keep]
 *   --skip-build  usa o dist/libs/core que já existe
 *   --keep        não apaga a pasta temporária
 */
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';

const ROOT = resolve(import.meta.dirname, '..');
const DIST = join(ROOT, 'dist/libs/core');
const NG = join(ROOT, 'node_modules/@angular/cli/bin/ng.js');
const ANGULAR_ANTERIOR = { angular: '^21.0.0', typescript: '~5.9.0' };

const { values: args } = parseArgs({
  options: {
    tag: { type: 'string' },
    'skip-build': { type: 'boolean', default: false },
    keep: { type: 'boolean', default: false },
  },
});

const lerJson = (arquivo) => JSON.parse(readFileSync(arquivo, 'utf8'));
const gravarJson = (arquivo, dados) => writeFileSync(arquivo, JSON.stringify(dados, null, 2));

class Falha extends Error {}
function exigir(condicao, mensagem) {
  if (!condicao) throw new Falha(`esperado: ${mensagem}`);
  console.log(`  ok  ${mensagem}`);
}

function rodar(comando, argumentos, cwd) {
  const r = spawnSync(comando, argumentos, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: {
      ...process.env,
      NG_CLI_ANALYTICS: 'false',
      // Uma config local que ignora peers esconderia justamente o que se testa.
      npm_config_legacy_peer_deps: 'false',
      npm_config_force: 'false',
    },
  });
  if (r.error) throw r.error;
  return { status: r.status, saida: `${r.stdout}${r.stderr}` };
}

function rodarOuFalhar(comando, argumentos, cwd) {
  const r = rodar(comando, argumentos, cwd);
  if (r.status !== 0) {
    throw new Falha(`${comando} ${argumentos.join(' ')} saiu com ${r.status}\n${r.saida.slice(-6000)}`);
  }
  return r.saida;
}

/** Tags md-* que um arquivo de registro promete, tiradas dos imports dele. */
function elementosDe(arquivo) {
  const fonte = readFileSync(join(ROOT, arquivo), 'utf8');
  const tags = [...fonte.matchAll(/^import \{ (Md\w+) \} from '@material\/web/gm)].map(([, classe]) =>
    classe.replace(/(?!^)([A-Z])/g, '-$1').toLowerCase(),
  );
  if (tags.length === 0) throw new Falha(`nenhum elemento encontrado em ${arquivo}`);
  return tags;
}

const BOTAO = `<iu-button label="Confirmar" (clicked)="cliques.set(cliques() + 1)" />
    <output id="cliques">{{ cliques() }}</output>`;

async function clicarNoBotao(pagina, nome) {
  const botao = pagina.getByRole('button', { name: 'Confirmar' });
  const caixa = (await botao.count()) === 1 ? await pagina.locator('iu-button', { hasText: 'Confirmar' }).boundingBox() : null;
  exigir(
    caixa && caixa.width >= 64 && caixa.height >= 32,
    `${nome}: botão visível com o texto "Confirmar"` +
      (caixa ? ` (${Math.round(caixa.width)}x${Math.round(caixa.height)}px)` : ''),
  );
  await botao.click();
  // O app novo não usa zone.js: o contador é atualizado logo depois do clique, não durante.
  await pagina.locator('#cliques', { hasText: '1' }).waitFor({ timeout: 2000 }).catch(() => {});
  const cliques = await pagina.locator('#cliques').textContent();
  exigir(cliques === '1', `${nome}: um clique emite (clicked) uma vez (contador: ${cliques})`);
}

const TABELA = `<iu-data-table
      #tabela
      [columns]="[{ key: 'nome', label: 'Nome', sortable: true }]"
      [data]="[{ nome: 'Bia' }, { nome: 'Ana' }]"
      [selectable]="true"
    />
    <output id="selecionadas">{{ tabela.selected().size }}</output>`;

async function usarTabela(pagina, nome) {
  await pagina.getByRole('columnheader', { name: 'Nome' }).getByRole('button').click();
  // O app novo não usa zone.js: a tela é atualizada logo depois do clique, não durante.
  await pagina.locator('tbody tr', { hasText: 'Ana' }).and(pagina.locator(':first-child')).waitFor({ timeout: 2000 }).catch(() => {});
  const nomes = (await pagina.locator('tbody td[data-label="Nome"]').allTextContents()).map((t) => t.trim());
  exigir(nomes.join() === 'Ana,Bia', `${nome}: clicar no cabeçalho ordena a tabela (${nomes})`);
  const caixa = pagina.getByRole('checkbox', { name: 'Select all rows on this page' });
  await caixa.click();
  await pagina.locator('#selecionadas', { hasText: '2' }).waitFor({ timeout: 2000 }).catch(() => {});
  const selecionadas = await pagina.locator('#selecionadas').textContent();
  exigir(selecionadas === '2', `${nome}: a caixa do cabeçalho seleciona a página (${selecionadas} linhas)`);
}

const PASSOS = `<iu-stepper #passos [steps]="[{ label: 'Dados', invalid: cliques() === 0 }, { label: 'Revisão' }]">
      <button type="button" [attr.aria-invalid]="cliques() === 0" (click)="cliques.set(1)">Preencher</button>
    </iu-stepper>
    <output id="passo">{{ passos.activeStep() }}</output>`;

async function usarPassos(pagina, nome) {
  const passo = async (esperado) => {
    await pagina.locator('#passo', { hasText: esperado }).waitFor({ timeout: 2000 }).catch(() => {});
    return pagina.locator('#passo').textContent();
  };
  const avancar = pagina.locator('iu-stepper').getByRole('button', { name: 'Next' });
  const preencher = pagina.getByRole('button', { name: 'Preencher' });
  // Na entrada principal o contador é o mesmo do botão, que já foi clicado.
  if ((await preencher.getAttribute('aria-invalid')) === 'true') {
    await avancar.click();
    await pagina.locator('iu-stepper [aria-live]', { hasText: 'Dados has errors' }).waitFor({ state: 'attached', timeout: 2000 }).catch(() => {});
    const focado = await pagina.evaluate(() => document.activeElement?.textContent);
    exigir((await passo('0')) === '0' && focado === 'Preencher', `${nome}: passo inválido não avança e o foco vai ao campo (${focado})`);
    await preencher.click();
  }
  await avancar.click();
  const atual = await passo('1');
  exigir(atual === '1', `${nome}: passo válido avança (passo: ${atual})`);
}

const ENTRADAS = [
  {
    nome: 'ng-m3/button',
    elementos: elementosDe('libs/core/button/src/lib/material-web-button.ts'),
    classes: ['ButtonComponent'],
    template: BOTAO,
    usar: [clicarNoBotao],
  },
  {
    nome: 'ng-m3/data-table',
    elementos: elementosDe('libs/core/data-table/src/lib/material-web-data-table.ts'),
    classes: ['DataTableComponent'],
    template: TABELA,
    usar: [usarTabela],
  },
  {
    nome: 'ng-m3/stepper',
    // Os botões vêm de ng-m3/button.
    elementos: elementosDe('libs/core/button/src/lib/material-web-button.ts'),
    classes: ['StepperComponent'],
    template: PASSOS,
    usar: [usarPassos],
  },
  {
    nome: 'ng-m3',
    elementos: elementosDe('libs/core/src/lib/material/material-web.ts'),
    classes: [
      'ButtonComponent', 'CheckboxComponent', 'ChipComponent', 'DataTableComponent', 'FabComponent',
      'IconButtonComponent', 'InputComponent', 'ProgressComponent', 'RadioComponent',
      'SelectComponent', 'SliderComponent', 'StepperComponent', 'SwitchComponent',
    ],
    usar: [clicarNoBotao, usarTabela, usarPassos],
    template: `${BOTAO}
    ${TABELA}
    ${PASSOS}
    <iu-checkbox label="Aceito" />
    <iu-chip label="Filtro" variant="filter" />
    <iu-fab icon="add" ariaLabel="Novo" />
    <iu-icon-button icon="home" ariaLabel="Início" />
    <iu-input label="Nome" />
    <iu-progress [value]="0.5" ariaLabel="Progresso" />
    <iu-radio label="Opção" value="a" />
    <iu-select label="Cidade" />
    <iu-slider ariaLabel="Volume" />
    <iu-switch label="Ativo" />`,
  },
];

function escreverApp(app, { nome, classes, template }) {
  writeFileSync(
    join(app, 'src/app/app.ts'),
    `import { Component, signal } from '@angular/core';
import { ${classes.join(', ')} } from '${nome}';

@Component({
  selector: 'app-root',
  imports: [${classes.join(', ')}],
  template: \`
    ${template}
  \`,
})
export class App {
  protected readonly cliques = signal(0);
}
`,
  );
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

async function servir(pasta) {
  const servidor = createServer(async (req, res) => {
    const caminho = new URL(req.url, 'http://localhost').pathname;
    try {
      const corpo = await readFile(join(pasta, caminho === '/' ? 'index.html' : caminho));
      res.writeHead(200, { 'content-type': MIME[extname(caminho) || '.html'] ?? 'application/octet-stream' });
      res.end(corpo);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((pronto) => servidor.listen(0, '127.0.0.1', pronto));
  return { servidor, url: `http://127.0.0.1:${servidor.address().port}/` };
}

async function conferirNoNavegador(pasta, { nome, elementos, usar }) {
  const { servidor, url } = await servir(pasta);
  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage();
    const erros = [];
    pagina.on('pageerror', (e) => erros.push(String(e)));
    pagina.on('console', (m) => {
      if (m.type() === 'error' && !m.location().url.endsWith('/favicon.ico')) erros.push(m.text());
    });
    await pagina.goto(url, { waitUntil: 'networkidle' });

    const faltando = await pagina.evaluate(
      (tags) => tags.filter((t) => !customElements.get(t)),
      elementos,
    );
    exigir(
      faltando.length === 0,
      `${nome}: ${elementos.length - faltando.length} de ${elementos.length} elementos do Material registrados` +
        (faltando.length ? ` (faltam: ${faltando.join(', ')})` : ''),
    );

    const semRegistro = await pagina.evaluate(() =>
      [...document.querySelectorAll('app-root *')]
        .filter((el) => el.localName.startsWith('md-') && !el.shadowRoot)
        .map((el) => el.localName),
    );
    exigir(
      semRegistro.length === 0,
      `${nome}: todo md-* da página foi desenhado` + (semRegistro.length ? ` (não: ${semRegistro})` : ''),
    );

    for (const conferir of usar) await conferir(pagina, nome);
    exigir(erros.length === 0, `${nome}: sem erro no console${erros.length ? `\n${erros.join('\n')}` : ''}`);
  } finally {
    await navegador.close();
    servidor.close();
  }
}

function conferirConflitoNoAngularAnterior(temp, app, tgz) {
  const { dependencies, devDependencies } = lerJson(join(app, 'package.json'));
  const trocar = (deps) =>
    Object.fromEntries(
      Object.entries(deps)
        .filter(([nome]) => nome.startsWith('@angular/') || ['rxjs', 'tslib', 'typescript'].includes(nome))
        .map(([nome, versao]) => {
          if (nome.startsWith('@angular/')) return [nome, ANGULAR_ANTERIOR.angular];
          return [nome, nome === 'typescript' ? ANGULAR_ANTERIOR.typescript : versao];
        }),
    );
  const pasta = join(temp, 'app-angular-21');
  mkdirSync(pasta);
  gravarJson(join(pasta, 'package.json'), {
    name: 'app-angular-21',
    private: true,
    dependencies: trocar(dependencies),
    devDependencies: trocar(devDependencies),
  });

  // Sem o pacote tem de resolver: senão o conflito abaixo não provaria nada.
  rodarOuFalhar('npm', ['install', '--package-lock-only', '--no-audit', '--no-fund'], pasta);
  const versao = lerJson(join(pasta, 'package-lock.json')).packages['node_modules/@angular/core'].version;
  const r = rodar('npm', ['install', tgz, '@material/web', '--package-lock-only', '--no-audit', '--no-fund'], pasta);
  const motivo = r.saida.split('\n').find((l) => /peer @angular\/\w+@.* from ng-m3@/.test(l));
  exigir(
    r.status !== 0 && r.saida.includes('ERESOLVE') && motivo,
    `Angular ${versao}: npm install acusa conflito de peer` +
      (motivo ? ` (${motivo.replace(/^npm (error|ERR!)\s*/, '').trim()})` : `, mas saiu com ${r.status}`),
  );
}

async function main() {
  const { version } = lerJson(join(ROOT, 'libs/core/package.json'));
  if (args.tag !== undefined) {
    exigir(args.tag === `v${version}`, `tag ${args.tag} = versão ${version} do pacote`);
  }

  if (!args['skip-build']) {
    rodarOuFalhar('npx', ['nx', 'run', 'core:build-publishable:production'], ROOT);
  }
  exigir(existsSync(join(DIST, 'package.json')), 'biblioteca compilada em dist/libs/core');
  const [{ filename }] = JSON.parse(
    rodarOuFalhar('npm', ['pack', DIST, '--json', '--silent', '--pack-destination', join(ROOT, 'dist')], ROOT),
  );
  const tgz = join(ROOT, 'dist', filename);
  exigir(filename === `ng-m3-${version}.tgz`, `pacote gerado: dist/${filename}`);

  const temp = mkdtempSync(join(tmpdir(), 'ng-m3-pacote-'));
  try {
    const app = join(temp, 'app');
    rodarOuFalhar(
      process.execPath,
      [NG, 'new', 'app', '--defaults', '--style=css', '--ssr=false', '--skip-git', '--skip-tests', '--skip-install', '--package-manager=npm'],
      temp,
    );

    conferirConflitoNoAngularAnterior(temp, app, tgz);

    rodarOuFalhar('npm', ['install', '--no-audit', '--no-fund'], app);
    rodarOuFalhar('npm', ['install', tgz, '@material/web', '--no-audit', '--no-fund'], app);
    const angular = lerJson(join(app, 'node_modules/@angular/core/package.json')).version;
    const instalado = lerJson(join(app, 'node_modules/ng-m3/package.json')).version;
    exigir(instalado === version, `Angular ${angular}: npm install aceita ng-m3@${instalado}`);

    for (const entrada of ENTRADAS) {
      escreverApp(app, entrada);
      rodarOuFalhar('npx', ['ng', 'build', '--configuration=production'], app);
      console.log(`  ok  ${entrada.nome}: ng build de produção`);
      await conferirNoNavegador(join(app, 'dist/app/browser'), entrada);
    }
  } finally {
    if (args.keep) console.log(`  pasta temporária: ${temp}`);
    else rmSync(temp, { recursive: true, force: true });
  }
}

try {
  await main();
  console.log('check-package: OK');
} catch (e) {
  console.error(`check-package: FALHOU — ${e instanceof Falha ? e.message : e.stack}`);
  process.exitCode = 1;
}
