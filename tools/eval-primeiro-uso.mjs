#!/usr/bin/env node
// Eval no navegador: o que alguém encontra nos primeiros minutos com a biblioteca.
//
// Demo (início, vitrine, tabela) e componentes soltos (select, diálogo, menu,
// senha, calendário), com clique e tecla de verdade. Confere o que aparece na
// tela e o que o navegador entrega ao leitor de tela, não o estado interno.
//
// Uso:
//   node tools/eval-primeiro-uso.mjs [--port 4373] [--sem-build] [--fotos PASTA]
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AxeBuilder } from '@axe-core/playwright';
import { chromium } from '@playwright/test';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist/eval-primeiro-uso/browser');
const args = process.argv.slice(2);
const opcao = (nome, padrao) => (args.includes(nome) ? args[args.indexOf(nome) + 1] : padrao);
const PORT = Number(opcao('--port', 4373));
const FOTOS = opcao('--fotos', null);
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
    execFileSync('npx', ['nx', 'run', 'eval-primeiro-uso:bundle'], { cwd: ROOT, stdio: 'inherit' });
  }
  const server = await servir();
  const browser = await chromium.launch();
  const erros = [];
  const abrir = async (rota, opcoes = {}) => {
    const contexto = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...opcoes });
    await contexto.grantPermissions(['clipboard-read', 'clipboard-write']);
    const page = await contexto.newPage();
    page.setDefaultTimeout(4000);
    page.setDefaultNavigationTimeout(20000);
    page.on('pageerror', (e) => erros.push(`${rota}: ${e.message}`));
    // O calendário abre no mês corrente: fixa o dia para o resultado não mudar.
    await page.clock.setFixedTime(new Date(2026, 5, 17, 12));
    await page.goto(`http://127.0.0.1:${PORT}${rota}`);
    await page.waitForSelector('h1');
    await page.waitForTimeout(600);
    return page;
  };
  // Cada bloco registra a própria falha e deixa os outros correrem.
  const bloco = async (nome, fn) => {
    try {
      await fn();
    } catch (e) {
      conferir(`${nome}: chega ao fim`, e.message.split('\n')[0], 'sem erro');
    }
  };
  const foto = async (page, nome) => FOTOS && (await page.screenshot({ path: join(FOTOS, `${nome}.png`) }));

  try {
    // ── select: limpar o formulário limpa a tela ────────────────────────
    await bloco('select', async () => {
      const page = await abrir('/casos');
      for (const [id, nome] of [['sf', 'Signal Forms'], ['rf', 'Reactive Forms']]) {
        const naTela = () => page.locator(`#${id} [role=combobox] #label`).innerText().then((t) => t.trim());
        const modelo = () =>
          id === 'sf' ? page.locator('#sf-valor').textContent() : page.evaluate(() => window.controle.value ?? '');
        const escolher = async (valor) => {
          await page.locator(`#${id} [role=combobox]`).click();
          await page.waitForTimeout(400);
          await page.locator(`#${id} md-select-option[value=${valor}]`).click();
          await page.waitForTimeout(400);
        };
        for (const vez of [1, 2]) {
          await escolher('pt');
          conferir(`select (${nome}): escolha ${vez} chega à tela e ao modelo`, [await naTela(), await modelo()], ['Portugal', 'pt']);
          await page.locator(`#${id}-reset`).click();
          await page.waitForTimeout(200);
          conferir(`select (${nome}): limpar ${vez} chega à tela e ao modelo`, [await naTela(), await modelo()], ['', '']);
        }
        await escolher('br');
        conferir(`select (${nome}): depois de limpar, outra opção`, [await naTela(), await modelo()], ['Brasil', 'br']);
      }
    });

    // ── diálogo ─────────────────────────────────────────────────────────
    await bloco('diálogo da vitrine', async () => {
      const page = await abrir('/showcase');
      await page.locator('#dialog iu-button', { hasText: 'Open Dialog' }).click();
      await page.waitForTimeout(700);
      await foto(page, 'vitrine-dialogo');
      conferir(
        'vitrine: o diálogo mostra o texto',
        await page.locator('#dialog iu-dialog').getByText('This is a dialog with some content.').isVisible(),
        true,
      );
      await page.locator('#dialog iu-dialog').getByRole('button', { name: 'Close' }).click();
      await page.waitForTimeout(700);
      conferir('vitrine: o botão fecha o diálogo', await page.locator('#dialog dialog').evaluate((d) => d.open), false);
    });

    await bloco('diálogo', async () => {
      const page = await abrir('/casos');
      const aberto = (id) => page.locator(`#${id} dialog`).evaluate((d) => d.open);
      await page.locator('#abrir-alerta').click();
      await page.waitForTimeout(700);
      await foto(page, 'dialogo-alerta');
      const icone = await page.locator('#alerta md-icon').first().boundingBox();
      conferir('dialog: o ícone aparece', !!icone && icone.width > 0 && icone.height > 0, true);
      for (const vez of [1, 2, 3]) {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(500);
        conferir(`dialog alert: Esc (${vez}ª vez) não fecha`, await aberto('alerta'), true);
      }
      await page.mouse.click(5, 5);
      await page.waitForTimeout(500);
      conferir('dialog alert: clique fora não fecha', await aberto('alerta'), true);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
      conferir('dialog alert: Esc depois do clique fora não fecha', await aberto('alerta'), true);
      await page.locator('#alerta').getByRole('button', { name: 'Voltar' }).click();
      await page.waitForTimeout(500);
      conferir('dialog alert: o botão fecha', await aberto('alerta'), false);

      for (const [nome, acao] of [['Esc', () => page.keyboard.press('Escape')], ['clique fora', () => page.mouse.click(5, 5)]]) {
        await page.locator('#abrir-simples').click();
        await page.waitForTimeout(700);
        await acao();
        await page.waitForTimeout(500);
        conferir(`dialog simple: ${nome} fecha`, await aberto('simples'), false);
      }
    });

    // ── menu e senha: o que o leitor de tela recebe ─────────────────────
    await bloco('menu e senha', async () => {
      const page = await abrir('/casos');
      const anuncio = (alvo) => alvo.evaluate((b) => [b.getAttribute('aria-haspopup'), b.getAttribute('aria-expanded')]);
      const botao = page.locator('#ancora button');
      conferir('button: anuncia que abre um menu', await anuncio(botao), ['menu', 'false']);
      await botao.click();
      await page.waitForTimeout(400);
      conferir('button: anuncia que o menu está aberto', await anuncio(botao), ['menu', 'true']);
      await page.keyboard.press('Escape');

      const nomes = async (id) => {
        const olho = page.locator(`#${id} md-icon-button button`);
        const antes = await olho.getAttribute('aria-label');
        await olho.click();
        await page.waitForTimeout(200);
        return [antes, await olho.getAttribute('aria-label')];
      };
      conferir('input de senha: nome padrão do botão', await nomes('senha'), ['Show password', 'Hide password']);
      conferir('input de senha: nome configurado', await nomes('senha-pt'), ['Mostrar senha', 'Ocultar senha']);

      const tabela = await abrir('/exemplo-tabela');
      const acoes = tabela.locator('iu-icon-button[id^=menu-anchor] button').first();
      conferir('tabela: o botão de ações anuncia o menu', await anuncio(acoes), ['menu', 'false']);
      await acoes.click();
      await tabela.waitForTimeout(400);
      conferir('tabela: e que o menu abriu', await anuncio(acoes), ['menu', 'true']);
    });

    // ── calendário pelo teclado (17/06/2026 é quarta) ───────────────────
    await bloco('date-picker', async () => {
      const page = await abrir('/casos');
      const campo = page.locator('#data [role=button]').first();
      const foco = () => page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
      const aberto = () => page.locator('#data [role=dialog]').count().then((n) => n > 0);
      const tecla = async (t) => {
        await page.keyboard.press(t);
        await page.waitForTimeout(120);
        return foco();
      };
      await campo.focus();
      conferir('date-picker: Enter abre com o foco em hoje', await tecla('Enter'), 'Wednesday, June 17, 2026');
      await foto(page, 'calendario');
      for (const [t, dia] of [
        ['ArrowRight', 'Thursday, June 18, 2026'],
        ['ArrowLeft', 'Wednesday, June 17, 2026'],
        ['ArrowDown', 'Wednesday, June 24, 2026'],
        ['ArrowUp', 'Wednesday, June 17, 2026'],
        ['Home', 'Sunday, June 14, 2026'],
        ['End', 'Saturday, June 20, 2026'],
        ['PageUp', 'Wednesday, May 20, 2026'],
        ['PageDown', 'Saturday, June 20, 2026'],
        ['Shift+PageDown', 'Sunday, June 20, 2027'],
        ['Shift+PageUp', 'Saturday, June 20, 2026'],
      ]) {
        conferir(`date-picker: ${t}`, await tecla(t), dia);
      }
      for (let i = 0; i < 2; i++) await tecla('ArrowDown');
      conferir('date-picker: a seta atravessa o fim do mês', await foco(), 'Saturday, July 4, 2026');
      conferir(
        'date-picker: só um dia no caminho do Tab',
        await page.locator('#data [role=gridcell][tabindex="0"]').count(),
        1,
      );
      conferir(
        'date-picker: Tab não sai do calendário aberto',
        await (async () => {
          for (let i = 0; i < 6; i++) {
            await page.keyboard.press('Tab');
            if (!(await page.evaluate(() => !!document.activeElement.closest('#data [role=dialog]')))) return `saiu no ${i + 1}º Tab`;
          }
          return 'ficou';
        })(),
        'ficou',
      );
      await tecla('Escape');
      const noCampo = () => campo.evaluate((c) => c === document.activeElement);
      conferir('date-picker: Esc fecha e devolve o foco', [await aberto(), await noCampo()], [false, true]);
      await tecla('Enter');
      await tecla('ArrowRight');
      await tecla('Enter');
      conferir('date-picker: Enter escolhe, fecha e devolve o foco', [
        await page.locator('#escolhida').textContent(), await aberto(), await noCampo(),
      ], ['2026-06-18', false, true]);
      conferir('date-picker: reabre no dia escolhido', await tecla('Space'), 'Thursday, June 18, 2026');

      // Fora do limite (antes de 10/05/2026): o foco passa, Enter não escolhe.
      await tecla('PageUp');
      await tecla('ArrowUp');
      await tecla('ArrowUp');
      conferir('date-picker: dia bloqueado é anunciado como tal', [
        await foco(), await page.evaluate(() => document.activeElement.getAttribute('aria-disabled')),
      ], ['Monday, May 4, 2026', 'true']);
      await tecla('Enter');
      conferir('date-picker: dia bloqueado não é escolhido', [await page.locator('#escolhida').textContent(), await aberto()], ['2026-06-18', true]);
      await tecla('Escape');

      const limpar = page.locator('#data .iu-date-picker__clear');
      await limpar.focus();
      await tecla('Enter');
      conferir('date-picker: Enter no botão de limpar só limpa', [await page.locator('#escolhida').textContent(), await aberto()], ['-', false]);

      // Todos os botões do calendário, por clique, dentro de um <form>.
      await campo.click();
      await page.locator('#data [aria-label="Next month"]').click();
      await page.locator('#data [aria-label="Previous month"]').click();
      await page.locator('#data .iu-date-picker__month-btn').click();
      await page.locator('#data .iu-date-picker__year-nav button').first().click();
      await page.locator('#data .iu-date-picker__year-nav button').last().click();
      await page.locator('#data .iu-date-picker__month-cell', { hasText: 'Aug' }).click();
      await page.waitForTimeout(150);
      conferir('date-picker: escolher o mês leva o foco a um dia dele', /August \d+, 2026/.test(await foco()), true);
      const axe = await new AxeBuilder({ page }).include('#data').analyze();
      conferir('date-picker: axe sem violação, aberto', axe.violations.map((v) => `${v.id}: ${v.nodes[0].html.slice(0, 90)}`), []);
      await page.locator('#data [aria-label="Tuesday, August 18, 2026"]').click();
      await page.waitForTimeout(200);
      conferir('date-picker: clique escolhe', await page.locator('#escolhida').textContent(), '2026-08-18');
      const axeCheio = await new AxeBuilder({ page }).include('#data').analyze();
      conferir('date-picker: axe sem violação, com data', axeCheio.violations.map((v) => `${v.id}: ${v.nodes[0].html.slice(0, 90)}`), []);

      await page.locator('#periodo [role=button]').first().focus();
      await tecla('Enter');
      await tecla('Enter');
      await tecla('ArrowDown');
      await tecla('Enter');
      conferir('date-picker: período inteiro pelo teclado', await page.locator('#intervalo').textContent(), '2026-06-17 2026-06-24');
      conferir('date-picker: nenhum botão enviou o formulário', await page.locator('#envios').textContent(), '0');
    });

    await bloco('date-picker: valor inicial e clique fora', async () => {
      const page = await abrir('/casos');
      const valor = () => page.locator('#inicial .iu-date-picker__value').textContent();
      const aberto = (id) => page.locator(`#${id} [role=dialog]`).count();
      conferir('date-picker: initialDate aparece', await valor(), 'Mar 5, 2026');
      await page.locator('#mudar-inicial').click();
      await page.waitForTimeout(150);
      conferir('date-picker: initialDate que muda depois também', await valor(), 'Oct 20, 2026');
      await page.locator('#recriada [role=button]').first().click();
      await page.locator('#recriada [aria-label="Monday, March 9, 2026"]').click();
      for (let i = 0; i < 2; i++) await page.locator('#atualizar').click();
      await page.waitForTimeout(200);
      conferir(
        'date-picker: initialDate recriada a cada atualização não desfaz a escolha',
        await page.locator('#recriada .iu-date-picker__value').textContent(),
        'Mar 9, 2026',
      );
      const campo = page.locator('#data [role=button]').first();
      await campo.click();
      await page.waitForTimeout(150);
      await page.locator('#data [aria-label="Next month"]').click();
      conferir('date-picker: clique dentro não fecha', await aberto('data'), 1);
      await page.locator('#senha input').click();
      await page.waitForTimeout(150);
      conferir('date-picker: clique fora fecha e o foco fica onde a pessoa clicou', [
        await aberto('data'), await page.evaluate(() => document.activeElement.closest('iu-input')?.id),
      ], [0, 'senha']);
      await campo.click();
      await page.waitForTimeout(150);
      await page.locator('#inicial [role=button]').first().dispatchEvent('pointerdown');
      await page.waitForTimeout(150);
      conferir('date-picker: tocar noutro calendário fecha este', await aberto('data'), 0);
    });

    // ── o valor chega antes dos dados ───────────────────────────────────
    await bloco('dados depois do valor', async () => {
      const page = await abrir('/dados-depois');
      const texto = (id) => page.locator(`#${id} [role=combobox] #label`).innerText().then((t) => t.trim());
      const marcada = (id) => page.locator(`#${id} md-select-option`).evaluateAll((os) => os.filter((o) => o.selected).map((o) => o.value));
      const carregar = async (id) => {
        await page.locator(`#${id}`).click();
        await page.waitForTimeout(500);
      };
      const abas = () => page.locator('#d-abas md-primary-tab').evaluateAll((ts) => ts.filter((t) => t.active).map((t) => t.textContent.trim()));
      const pagina = () => page.locator('#d-paginas select').evaluate((s) => s.value);

      await carregar('carregar');
      for (const id of ['d-sf', 'd-rf']) {
        conferir(`${id}: opções depois do valor, a tela mostra o valor`, [await texto(id), await marcada(id)], ['Portugal', ['pt']]);
      }
      conferir('radio-group: opção certa marcada', await page.locator('#d-radio md-radio').evaluateAll((rs) => rs.filter((r) => r.checked).map((r) => r.value)), ['pt']);
      conferir('tabs: aba pedida ativa', await abas(), ['Três']);
      conferir('chips: chip marcado', await page.locator('#d-chips md-filter-chip').evaluate((c) => c.selected), true);
      conferir('slider: máximo depois do valor', await page.locator('#d-slider md-slider input').evaluate((i) => i.valueAsNumber), 150);
      conferir('paginator: tamanho da página', await pagina(), '12');
      conferir('certificado energético: classe C', await page.locator('#energia select').first().evaluate((s) => s.value), 'C');
      conferir('dados novos não emitem change nem mexem no modelo', await page.evaluate(() => [window.mudancas, window.modelo()]), [[], ['pt', 'pt']]);

      await carregar('recarregar');
      for (const id of ['d-sf', 'd-rf']) {
        conferir(`${id}: opções recriadas, o valor continua`, [await texto(id), await marcada(id)], ['Portugal', ['pt']]);
      }
      conferir('tabs: aba nova não muda a ativa', await abas(), ['Três']);
      await page.locator('#d-abas md-primary-tab').first().click();
      await page.waitForTimeout(200);
      await carregar('recarregar');
      conferir('tabs: a escolha da pessoa vale mais que a inicial', [await abas(), await page.evaluate(() => window.mudancas)], [['Um'], ['abas:0']]);
      await carregar('trocar');
      conferir('select: trocar pelo código', await texto('d-sf'), 'Brasil');

      // busca: não dizer "nada encontrado" antes de procurar
      await page.locator('#d-busca input').click();
      await page.keyboard.type('lis');
      await page.waitForTimeout(100);
      conferir('search: antes de procurar, não diz que não achou', await page.locator('#d-busca .iu-search__no-results').count(), 0);
      await page.waitForTimeout(500);
      conferir('search: depois de procurar, diz', await page.locator('#d-busca .iu-search__no-results').count(), 1);
    });

    // ── listas em cascata: mudar o país zera a cidade ───────────────────
    await bloco('cascata', async () => {
      const page = await abrir('/dados-depois');
      const telas = () =>
        Promise.all(['c-sf', 'c-rf'].map((id) => page.locator(`#${id} [role=combobox] #label`).innerText().then((t) => t.trim())));
      const modelo = () => page.evaluate(() => window.cidades());
      const clicar = async (...ids) => {
        for (const id of ids) {
          await page.locator(`#${id}`).click();
          await page.waitForTimeout(400);
        }
      };
      const escolher = async (nome) => {
        for (const id of ['c-sf', 'c-rf']) {
          await page.locator(`#${id} [role=combobox]`).click();
          await page.waitForTimeout(400);
          await page.locator(`#${id} md-select-option`, { hasText: nome }).click();
          await page.waitForTimeout(400);
        }
      };
      conferir('cascata: começa com a cidade', await telas(), ['Lisboa', 'Lisboa']);
      await clicar('junto');
      conferir('cascata: lista trocada e valor limpo no mesmo clique', [await telas(), await modelo()], [['', ''], ['', '']]);
      await escolher('São Paulo');
      conferir('cascata: escolher na lista nova', [await telas(), await modelo()], [['São Paulo', 'São Paulo'], ['sp', 'sp']]);
      await clicar('so-lista', 'so-limpar');
      conferir('cascata: lista trocada antes, valor limpo depois', [await telas(), await modelo()], [['', ''], ['', '']]);
      await escolher('Lisboa');
      conferir('cascata: e a escolha seguinte emite', [await telas(), await modelo()], [['Lisboa', 'Lisboa'], ['lx', 'lx']]);
      await clicar('so-limpar');
      conferir('cascata: limpar com a mesma lista', [await telas(), await modelo()], [['', ''], ['', '']]);
      conferir('cascata: só as escolhas da pessoa emitem change', await page.evaluate(() => window.mudancas.length), 4);
    });

    await bloco('form-builder', async () => {
      const page = await abrir('/dados-depois');
      await page.locator('#carregar').click();
      await page.waitForTimeout(400);
      conferir('form-builder: campos que chegam depois trazem o valor', [
        await page.locator('#fb #nome').inputValue(), await page.locator('#fb #cidade').inputValue(),
      ], ['Ana', 'lx']);
      let navegou = false;
      page.on('framenavigated', () => (navegou = true));
      const esperado = JSON.stringify({ values: { nome: 'Ana', cidade: 'lx' }, isValid: true });
      const lido = () => page.locator('#fb-enviado').textContent({ timeout: 1500 }).catch(() => 'sem página');
      await page.locator('#fb button[type=submit]').click();
      await page.waitForTimeout(800);
      conferir('form-builder: enviar emite (submitted) e a página não recarrega', [await lido(), navegou], [esperado, false]);
      if (!navegou) {
        await page.locator('#fb #nome').fill('Bia');
        await page.locator('#fb #nome').press('Enter');
        await page.waitForTimeout(400);
        conferir('form-builder: Enter também', [await lido(), navegou], [esperado.replace('Ana', 'Bia'), false]);
        await page.locator('#alternar').click();
        await page.waitForTimeout(200);
        const sumiu = await page.locator('#fb #nome').count();
        await page.locator('#alternar').click();
        await page.waitForTimeout(200);
        conferir('form-builder: campo que sai e volta guarda o digitado', [sumiu, await page.locator('#fb #nome').inputValue()], [0, 'Bia']);
      }
    });

    // ── antes do JavaScript da página ───────────────────────────────────
    await bloco('sem piscar', async () => {
      for (const [colorScheme, salvo, esperado] of [
        ['dark', null, 'escuro'], ['light', null, 'claro'], ['dark', 'light', 'claro'], ['light', 'dark', 'escuro'], ['dark', 'system', 'escuro'],
      ]) {
        const contexto = await browser.newContext({ colorScheme });
        const page = await contexto.newPage();
        if (salvo) await page.addInitScript((m) => localStorage.setItem('m3-theme', m), salvo);
        await page.route('**/*.js', (r) => r.abort());
        await page.goto(`http://127.0.0.1:${PORT}/`);
        const [r, g, b] = await page.evaluate(() => getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number));
        conferir(`sistema ${colorScheme}, escolha ${salvo ?? 'nenhuma'}: já nasce ${esperado}`, r + g + b < 200 ? 'escuro' : 'claro', esperado);
        await contexto.close();
      }
    });

    // ── tema do sistema ─────────────────────────────────────────────────
    const luminancia = (page) =>
      page.evaluate(() => {
        const cor = (el) => getComputedStyle(el).backgroundColor;
        const alvo = [...document.querySelectorAll('.home, .showcase, .readme-showcase, app-showcase, app-root')].find(
          (el) => cor(el) !== 'rgba(0, 0, 0, 0)',
        );
        const [r, g, b] = cor(alvo).match(/\d+/g).map(Number);
        return r + g + b < 200 ? 'escuro' : 'claro';
      });
    for (const [rota, nome] of [['/', 'início'], ['/showcase', 'vitrine'], ['/readme-demo', 'página do README']]) {
      await bloco(`tema: ${nome}`, async () => {
        for (const [colorScheme, esperado] of [['dark', 'escuro'], ['light', 'claro']]) {
          const page = await abrir(rota, { colorScheme });
          conferir(`tema: ${nome} segue o sistema (${esperado})`, await luminancia(page), esperado);
          await foto(page, `tema-${nome}-${esperado}`);
          const axe = await new AxeBuilder({ page }).analyze();
          conferir(
            `tema: ${nome} (${esperado}) sem violação grave do axe`,
            axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id}: ${v.nodes[0].html.slice(0, 90)}`),
            [],
          );
          const oposto = esperado === 'escuro' ? 'claro' : 'escuro';
          await page.getByRole('button', { name: /claro|escuro/i }).first().click();
          await page.waitForTimeout(300);
          conferir(`tema: ${nome}, o botão troca para ${oposto}`, await luminancia(page), oposto);
        }
      });
    }

    // ── títulos dos cartões do início ───────────────────────────────────
    await bloco('títulos', async () => {
      const page = await abrir('/');
      await page.evaluate(() => document.fonts.ready);
      for (const width of [320, 360, 600, 768, 1024, 1280, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(100);
        const cortados = await page.locator('.iu-card__title').evaluateAll((ts) =>
          ts.filter((t) => t.scrollWidth > t.clientWidth).map((t) => t.textContent.trim()),
        );
        const rola = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
        conferir(`início em ${width}px: títulos cortados, rolagem lateral`, [cortados, rola], [[], false]);
      }
    });

    conferir('sem erro de JavaScript', erros, []);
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
