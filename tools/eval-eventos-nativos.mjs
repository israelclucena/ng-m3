#!/usr/bin/env node
// Eval no navegador: outputs com nome de evento nativo emitem UMA vez.
//
// Um componente com `change = output<boolean>()` cujo elemento interno dispara
// um `change` nativo que borbulha entrega dois valores a quem escreve
// `(change)="..."`: o do output e, depois, um Event cru. Chamar o handler à
// mão num teste não mostra isso — por isso aqui tudo é clique ou tecla de
// verdade, sobre uma página que usa os componentes por binding de template
// (tools/eval-eventos-nativos/main.ts).
//
// Uso:
//   node tools/eval-eventos-nativos.mjs [--port 4371] [--sem-build]
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist/eval-eventos-nativos/browser');
const args = process.argv.slice(2);
const portIdx = args.indexOf('--port');
const PORT = Number(portIdx >= 0 ? args[portIdx + 1] : 4371);
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.ico': 'image/x-icon' };

const falhas = [];
let total = 0;

function conferir(nome, obtido, esperado) {
  total++;
  const a = JSON.stringify(obtido);
  const b = JSON.stringify(esperado);
  const ok = a === b;
  if (!ok) falhas.push(nome);
  console.log(`${ok ? 'OK    ' : 'FALHOU'} ${nome}: ${a}${ok ? '' : ` (esperado ${b})`}`);
}

function servir() {
  const server = createServer(async (req, res) => {
    const caminho = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
    const ext = extname(caminho);
    try {
      const corpo = await readFile(join(DIST, ext ? caminho : 'index.html'));
      res.writeHead(200, { 'content-type': MIME[ext || '.html'] ?? 'application/octet-stream' });
      res.end(corpo);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  return new Promise((resolve) => server.listen(PORT, '127.0.0.1', () => resolve(server)));
}

async function main() {
  if (!args.includes('--sem-build')) {
    execFileSync('npx', ['nx', 'run', 'eval-eventos-nativos:bundle'], { cwd: ROOT, stdio: 'inherit' });
  }
  const server = await servir();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const erros = [];
    page.on('pageerror', (e) => erros.push(e.message));
    const url = `http://127.0.0.1:${PORT}`;
    await page.goto(url);
    await page.waitForSelector('#avulsos md-checkbox');
    await page.waitForTimeout(500);

    // Roda a ação e devolve só o que foi emitido por ela, no formato "tipo:valor".
    const emitido = async (acao, ...origens) => {
      const antes = await page.evaluate(() => window.emissoes.length);
      await acao();
      await page.waitForTimeout(250);
      const novas = await page.evaluate((n) => window.emissoes.slice(n), antes);
      return novas
        .filter((e) => origens.includes(e.origem))
        .map((e) => `${e.tipo}:${JSON.stringify(e.valor)}`);
    };
    const clicar = (seletor) => () => page.locator(seletor).click();
    const tecla = (seletor, t) => async () => {
      await page.locator(seletor).focus();
      await page.keyboard.press(t);
    };

    // ── change ──────────────────────────────────────────────────────────
    for (const [id, tag] of [['checkbox', 'md-checkbox'], ['switch', 'md-switch']]) {
      const alvo = `#${id} ${tag}`;
      conferir(`${id}: clique marca`, await emitido(clicar(alvo), id), ['boolean:true']);
      conferir(`${id}: clique desmarca`, await emitido(clicar(alvo), id), ['boolean:false']);
      conferir(`${id}: clique no rótulo`, await emitido(clicar(`#${id} .iu-${id}__label`), id), ['boolean:true']);
      conferir(`${id}: tecla Espaço`, await emitido(tecla(alvo, 'Space'), id), ['boolean:false']);
    }

    conferir('radio: clique em A', await emitido(clicar('#radio-a md-radio'), 'radio'), ['string:"a"']);
    conferir('radio: clique em B', await emitido(clicar('#radio-b md-radio'), 'radio'), ['string:"b"']);

    // Arraste curto: vários `input`, um único `change` ao soltar.
    const caixa = await page.locator('#slider md-slider').boundingBox();
    const y = caixa.y + caixa.height / 2;
    const arrastar = async () => {
      await page.mouse.move(caixa.x + caixa.width / 2, y);
      await page.mouse.down();
      await page.mouse.move(caixa.x + caixa.width * 0.7, y, { steps: 3 });
      await page.mouse.up();
    };
    const arraste = await emitido(arrastar, 'slider');
    conferir('slider: arraste emite 1 change, numérico', arraste.map((e) => e.split(':')[0]), ['number']);
    const tecladoSlider = () => page.keyboard.press('ArrowRight');
    conferir('slider: seta emite 1 change', await emitido(tecladoSlider, 'slider'), [
      `number:${await page.evaluate(() => document.querySelector('#slider md-slider').value)}`,
    ]);
    const inputs = await emitido(tecladoSlider, 'slider-input');
    conferir('slider: seta emite 1 input, numérico', inputs.map((e) => e.split(':')[0]), ['number']);

    const pontaInicial = () => page.locator('#faixa md-slider').locator('input.start');
    await pontaInicial().focus();
    conferir('slider em faixa: seta emite 1 change', await emitido(tecladoSlider, 'faixa'), ['object:{"start":21,"end":80}']);
    conferir('slider em faixa: seta emite 1 input', await emitido(tecladoSlider, 'faixa-input'), ['object:{"start":22,"end":80}']);

    const aba = (n) => `#tabs md-primary-tab:nth-child(${n})`;
    conferir('tabs: clique na 2ª', await emitido(clicar(aba(2)), 'tabs'), ['number:1']);
    conferir('tabs: clique na 3ª', await emitido(clicar(aba(3)), 'tabs'), ['number:2']);

    // iu-select declara `output<Event>()`: o tipo certo É um Event, mas um só.
    const escolher = (id, valor) => async () => {
      await page.locator(`#${id} md-outlined-select`).click();
      await page.waitForTimeout(400);
      await page.locator(`#${id} md-select-option[value=${valor}]`).click();
      await page.waitForTimeout(400);
    };
    conferir('select: escolher X (change)', await emitido(escolher('select', 'x'), 'select'), ['Event:"x"']);
    conferir('select: escolher Y (input)', await emitido(escolher('select', 'y'), 'select-input'), ['Event:"y"']);

    // ── select (evento nativo de seleção de texto) ──────────────────────
    const buscar = (id, texto) => async () => {
      await page.locator(`#${id} input`).click();
      await page.keyboard.type(texto);
      await page.keyboard.press('ControlOrMeta+A');
    };
    conferir('search: selecionar o texto não emite', await emitido(buscar('search', 'lis'), 'search'), []);
    conferir('search: escolher resultado', await emitido(clicar('#search .iu-search__result'), 'search'), [
      'object:{"id":"1","label":"Lisboa"}',
    ]);
    conferir('global-search: selecionar o texto não emite', await emitido(buscar('global-search', 'lis'), 'global-search'), []);
    await page.keyboard.press('Escape');

    // ── chip de filtro avulso ───────────────────────────────────────────
    conferir('chip: 1º clique', await emitido(clicar('#chip md-filter-chip'), 'chip'), ['boolean:true']);
    conferir('chip: 2º clique', await emitido(clicar('#chip md-filter-chip'), 'chip'), ['boolean:false']);
    conferir('chip: tecla Enter', await emitido(tecla('#chip md-filter-chip', 'Enter'), 'chip'), ['boolean:true']);
    const duasVias = [];
    for (let i = 0; i < 2; i++) {
      await page.locator('#chip-duplo md-filter-chip').click();
      await page.waitForTimeout(100);
      duasVias.push(await page.locator('#chip-duplo-valor').textContent());
    }
    conferir('chip: [(selected)] acompanha os cliques', duasVias, ['true', 'false']);

    // ── [formField] ─────────────────────────────────────────────────────
    await page.locator('#f-checkbox md-checkbox').click();
    await page.locator('#f-switch md-switch').click();
    await page.locator('#f-slider md-slider').focus();
    await page.keyboard.press('ArrowRight');
    conferir('radio dentro do grupo: clique', await emitido(clicar('#f-radio-b md-radio'), 'f-radio'), ['string:"b"']);
    await escolher('f-select', 'y')();
    conferir('[formField] recebe os cinco valores', JSON.parse(await page.locator('#f-valor').textContent()), {
      checkbox: true,
      switch: true,
      slider: 51,
      radio: 'b',
      select: 'y',
    });

    // ── páginas de exemplo ──────────────────────────────────────────────
    await page.goto(`${url}/exemplo-tabela`);
    const linha = page.locator('.exemplo-tabela__row').first();
    await linha.waitFor();
    await page.waitForTimeout(500);
    const selecionadas = () => page.locator('.iu-data-table__row--selected').count();
    const contagens = [];
    for (let i = 0; i < 2; i++) {
      await linha.locator('md-checkbox').click();
      await page.waitForTimeout(150);
      contagens.push(await selecionadas());
    }
    conferir('tabela: marcar e desmarcar uma linha', contagens, [1, 0]);
    const todos = [];
    for (let i = 0; i < 2; i++) {
      await page.locator('.iu-data-table__header--select md-checkbox').click();
      await page.waitForTimeout(150);
      todos.push(await selecionadas());
    }
    conferir('tabela: marcar e desmarcar a página', todos, [10, 0]);

    await page.goto(`${url}/exemplo-formulario-etapas`);
    const etapas = page.locator('app-formulario-etapas-exemplo');
    const campo = (n) => etapas.locator('iu-input input').nth(n);
    const avancar = () => etapas.locator('iu-button md-filled-button', { hasText: /^\s*(Avançar|Enviar)/ }).click();
    await campo(0).fill('Ana Souza');
    await campo(1).fill('ana@exemplo.pt');
    await avancar();
    await page.waitForTimeout(300);
    await campo(0).fill('Lisboa');
    await etapas.locator('md-outlined-select').click();
    await page.waitForTimeout(400);
    await etapas.locator('md-select-option').nth(1).click();
    await page.waitForTimeout(400);
    await avancar();
    await etapas.locator('iu-radio', { hasText: 'Erro' }).locator('md-radio').click();
    await avancar();
    await page.waitForTimeout(900);
    conferir(
      'formulário em etapas: simular erro mostra o alerta',
      await etapas.locator('.formulario-etapas-exemplo__erro-envio').count(),
      1,
    );

    conferir('sem erro de JavaScript na página', erros, []);
  } finally {
    await browser.close();
    server.close();
  }

  console.log(`\n${total - falhas.length}/${total} verificações passaram.`);
  if (falhas.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error('FALHOU (erro inesperado):', err);
  process.exitCode = 1;
});
