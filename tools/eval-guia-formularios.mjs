#!/usr/bin/env node
// Eval no navegador da página /guia-formularios: usa cada controle com clique e
// tecla de verdade e confere que o estado mostrado, a mensagem de erro, o foco e
// o código copiado são os que a página promete. Inclui os erros comuns, o axe nos
// 2 temas e nas 2 larguras, a entrada na página inicial e na busca.
//
// Uso (sobre um build da demo já feito, com qualquer --base-href):
//   node tools/eval-guia-formularios.mjs [--prints <pasta>]
import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from '@playwright/test';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist/apps/demo/browser');
const EXEMPLOS = join(ROOT, 'apps/demo/src/app/guia-formularios/exemplos');
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.ico': 'image/x-icon' };
const args = process.argv.slice(2);
const PRINTS = args.includes('--prints') ? args[args.indexOf('--prints') + 1] : null;

const falhas = [];
let total = 0;
function conferir(nome, obtido, esperado) {
  total++;
  const [a, b] = [JSON.stringify(obtido), JSON.stringify(esperado)];
  if (a !== b) falhas.push(nome);
  console.log(`${a === b ? 'OK    ' : 'FALHOU'} ${nome}${a === b ? '' : `: ${a} (esperado ${b})`}`);
}

function servir(base) {
  const server = createServer(async (req, res) => {
    const caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let arquivo = join(DIST, caminho.slice(base.length));
    if ((await stat(arquivo).catch(() => null))?.isDirectory()) arquivo = join(arquivo, 'index.html');
    try {
      const corpo = await readFile(arquivo);
      res.writeHead(200, { 'content-type': MIME[extname(arquivo)] ?? 'application/octet-stream' });
      res.end(corpo);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const CONTROLES = [
  {
    id: 'campo-de-texto', erro: 'Informe seu e-mail', antes: '""', depois: '"ana@exemplo.com"',
    corrigir: async (p) => {
      await p.keyboard.type('ana');
      await p.waitForTimeout(100);
      conferir('campo-de-texto: a mensagem acompanha o que se digita',
        await p.locator('#campo-de-texto .controle__palco').getByText('Use o formato nome@exemplo.com').filter({ visible: true }).count(), 1);
      await p.keyboard.type('@exemplo.com');
    },
  },
  {
    id: 'selecao', erro: 'Escolha um país', antes: '""', depois: '"pt"',
    corrigir: async (p) => {
      await p.keyboard.press('Enter');
      await p.waitForTimeout(600);
      await p.keyboard.press('ArrowDown');
      await p.keyboard.press('Enter');
      await p.waitForTimeout(600);
    },
  },
  { id: 'caixa-de-marcar', erro: 'Aceite os termos para continuar', antes: 'false', depois: 'true', corrigir: (p) => p.keyboard.press('Space') },
  { id: 'chave', erro: 'Sua empresa exige as duas etapas', antes: 'false', depois: 'true', corrigir: (p) => p.keyboard.press('Enter') },
  { id: 'opcao', erro: 'Escolha a forma de entrega', antes: '""', depois: '"loja"', corrigir: (p) => p.keyboard.press('ArrowDown') },
  {
    id: 'controle-deslizante', erro: 'Reserve pelo menos 4 horas', antes: '0', depois: '4',
    corrigir: async (p) => { for (let i = 0; i < 4; i++) await p.keyboard.press('ArrowRight'); },
  },
];

async function main() {
  const html = readFileSync(join(DIST, 'guia-formularios/index.html'), 'utf8');
  const base = html.match(/<base href="([^"]+)"/)[1];
  const server = await servir(base);
  const origem = `http://127.0.0.1:${server.address().port}${base}`;
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const erros = [];
    page.on('pageerror', (e) => erros.push(e.message));
    page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
    const abrir = async (caminho = 'guia-formularios/') => {
      await page.goto(origem + caminho, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
    };

    // ── cada controle, só com o teclado ─────────────────────────────────
    await abrir();
    for (const c of CONTROLES) {
      const secao = page.locator(`#${c.id}`);
      const estado = async () => {
        await page.waitForTimeout(150);
        const ler = (nome) => secao.locator(`[data-estado=${nome}]`).textContent();
        return [await ler('valor'), await ler('invalido'), await ler('tocado'), await ler('desabilitado')];
      };
      const erroNaTela = () => secao.locator('.controle__palco').getByText(c.erro).filter({ visible: true }).count();
      const focarControle = async () => {
        await secao.focus();
        await page.keyboard.press('Tab');
      };

      conferir(`${c.id}: começa inválido, sem mostrar erro`, [await estado(), await erroNaTela()], [[c.antes, 'true', 'false', 'false'], 0]);
      await focarControle();
      await page.keyboard.press('Tab');
      conferir(`${c.id}: sair com Tab mostra o erro`, [await estado(), await erroNaTela()], [[c.antes, 'true', 'true', 'false'], 1]);
      await focarControle();
      await c.corrigir(page);
      conferir(`${c.id}: o teclado muda o valor e o erro sai`, [await estado(), await erroNaTela()], [[c.depois, 'false', 'true', 'false'], 0]);

      await secao.getByRole('button', { name: 'Recomeçar' }).click();
      conferir(`${c.id}: Recomeçar volta ao início`, await estado(), [c.antes, 'true', 'false', 'false']);
      await secao.getByRole('button', { name: 'Validar' }).click();
      await page.waitForTimeout(150);
      conferir(`${c.id}: Validar mostra o erro`, await erroNaTela(), 1);
      await secao.getByRole('button', { name: 'Desabilitar' }).click();
      conferir(`${c.id}: desabilitado não conta como inválido`, [await estado(), await erroNaTela()], [[c.antes, 'false', 'false', 'true'], 0]);
      const interno = secao.locator('.controle__palco').locator('input, md-radio, [role=combobox]').first();
      conferir(`${c.id}: desabilitado no controle de verdade`, await interno.evaluate((el) =>
        el.disabled === true || el.getAttribute('aria-disabled') === 'true'), true);
      await secao.getByRole('button', { name: 'Habilitar' }).click();
      await secao.getByRole('button', { name: 'Recomeçar' }).click();
    }

    // ── clique do mouse nos controles ───────────────────────────────────
    const valorDe = async (id) => {
      await page.waitForTimeout(150);
      return page.locator(`#${id} [data-estado=valor]`).textContent();
    };
    await page.locator('#selecao md-outlined-select').click();
    await page.waitForTimeout(600);
    await page.locator('#selecao md-select-option', { hasText: 'Brasil' }).click();
    await page.waitForTimeout(600);
    conferir('selecao: clique escolhe', await valorDe('selecao'), '"br"');
    await page.locator('#caixa-de-marcar').getByText('Li e aceito os termos', { exact: true }).click();
    conferir('caixa-de-marcar: clique no rótulo marca', await valorDe('caixa-de-marcar'), 'true');
    await page.locator('#chave md-switch').click();
    conferir('chave: clique liga', await valorDe('chave'), 'true');
    await page.locator('#opcao').getByText('Em casa', { exact: true }).click();
    conferir('opcao: clique no rótulo escolhe', await valorDe('opcao'), '"casa"');
    await page.locator('#controle-deslizante md-slider').scrollIntoViewIfNeeded();
    const trilho = await page.locator('#controle-deslizante md-slider').boundingBox();
    await page.mouse.click(trilho.x + trilho.width / 2, trilho.y + trilho.height / 2);
    conferir('controle-deslizante: clique no meio vai a 20', await valorDe('controle-deslizante'), '20');

    // ── formulário completo ─────────────────────────────────────────────
    await abrir();
    const completo = page.locator('#formulario-completo');
    const focado = () => page.evaluate(() => document.activeElement?.closest('iu-input, iu-checkbox')?.getAttribute('label'));
    await completo.getByRole('button', { name: 'Criar conta' }).click();
    await page.waitForTimeout(200);
    conferir('completo: enviar vazio foca o primeiro inválido', await focado(), 'Nome');
    for (const erro of ['Informe seu nome', 'Informe seu e-mail', 'Aceite os termos para continuar']) {
      conferir(`completo: mostra "${erro}"`, await completo.locator('app-formulario-completo').getByText(erro).filter({ visible: true }).count(), 1);
    }
    await page.keyboard.type('Ana');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    conferir('completo: Enter envia e foca o próximo inválido', await focado(), 'E-mail');
    await page.keyboard.type('ana@exemplo.com');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    conferir('completo: Enter envia e foca a caixa', await focado(), 'Li e aceito os termos');
    await page.keyboard.press('Space');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    conferir('completo: válido, envia', await completo.getByRole('status').textContent(), 'Conta criada para Ana.');

    // ── código copiado é o arquivo que roda ─────────────────────────────
    for (const id of ['formulario-completo', ...CONTROLES.map((c) => c.id)]) {
      await page.locator(`#${id}`).getByRole('button', { name: /^Copiar código/ }).click();
      await page.waitForTimeout(100);
      const copiado = await page.evaluate(() => navigator.clipboard.readText());
      conferir(`${id}: o código copiado é o do exemplo`, copiado === readFileSync(join(EXEMPLOS, `${id}.ts`), 'utf8'), true);
    }

    // ── erro comum ao vivo ──────────────────────────────────────────────
    const errado = page.locator('app-sem-form-field');
    await errado.locator('input').click();
    await page.keyboard.type('Ana');
    await page.waitForTimeout(150);
    conferir('sem FormField: o texto entra no campo e não no formulário', [
      await errado.locator('input').inputValue(), await errado.locator('[data-estado=valor]').textContent(),
    ], ['Ana', '""']);

    // ── índice, página inicial e busca ──────────────────────────────────
    await page.getByRole('navigation', { name: 'Nesta página' }).getByRole('link', { name: 'Erros comuns' }).click();
    await page.waitForTimeout(200);
    conferir('índice: leva o foco e o endereço à seção', await page.evaluate(() => [
      document.activeElement.id, location.hash, document.activeElement.getBoundingClientRect().top < innerHeight,
    ]), ['erros-comuns', '#erros-comuns', true]);
    await abrir('guia-formularios/#opcao');
    conferir('link com #opcao abre na seção', await page.evaluate(() => document.activeElement.id), 'opcao');
    await abrir('');
    await page.locator('a[href$="/guia-formularios"]').click();
    await page.waitForURL(/guia-formularios/);
    conferir('página inicial: o cartão abre o guia', await page.locator('h1').textContent(), 'Formulários');
    await abrir('');
    await page.locator('.busca-global__campo').click();
    await page.keyboard.type('formfield');
    await page.waitForTimeout(300);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.waitForURL(/guia-formularios/).catch(() => undefined);
    conferir('busca: "formfield" abre o guia', /guia-formularios/.test(page.url()), true);

    // ── axe, rolagem lateral e prints, com os erros à mostra ────────────
    if (PRINTS) mkdirSync(PRINTS, { recursive: true });
    for (const largura of [360, 1280]) {
      for (const tema of ['claro', 'escuro']) {
        await page.setViewportSize({ width: largura, height: 900 });
        await page.emulateMedia({ colorScheme: tema === 'escuro' ? 'dark' : 'light' });
        await abrir();
        conferir(`${largura}/${tema}: o tema é o pedido`, await page.locator('html').evaluate((el) => el.classList.contains('dark-theme')), tema === 'escuro');
        const axe = async () => (await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`);
        conferir(`${largura}/${tema}: axe sem violação`, await axe(), []);
        if (PRINTS) await page.screenshot({ path: join(PRINTS, `guia-${largura}-${tema}.png`), fullPage: true });
        await completo.getByRole('button', { name: 'Criar conta' }).click();
        for (const c of CONTROLES) await page.locator(`#${c.id}`).getByRole('button', { name: 'Validar' }).click();
        await page.waitForTimeout(400);
        conferir(`${largura}/${tema}: axe sem violação com os erros à mostra`, await axe(), []);
        conferir(`${largura}/${tema}: sem rolagem lateral`, await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
        if (PRINTS) {
          await page.evaluate(() => scrollTo(0, 0));
          await page.screenshot({ path: join(PRINTS, `guia-${largura}-${tema}-erros.png`), fullPage: true });
        }
      }
    }
    conferir('sem erro de JavaScript nem de console', erros, []);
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
