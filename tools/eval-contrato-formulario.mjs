#!/usr/bin/env node
// Eval no navegador: contrato de formulário dos seis controles.
//
// Lê a árvore de acessibilidade do navegador, não os atributos do DOM: os
// controles de verdade moram no shadow DOM do @material/web, e um
// `aria-describedby` escrito do lado de fora aparece no DOM sem nunca chegar
// ao leitor de tela.
//
// Confere também o envio pela tecla Enter, que o navegador não faz sozinho pelo
// mesmo motivo.
//
// Uso:
//   node tools/eval-contrato-formulario.mjs [--port 4372] [--sem-build]
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from '@playwright/test';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist/eval-contrato-formulario/browser');
const args = process.argv.slice(2);
const portIdx = args.indexOf('--port');
const PORT = Number(portIdx >= 0 ? args[portIdx + 1] : 4372);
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

const CONTROLES = [
  { id: 'input', papel: 'textbox', nome: 'Nome', erro: 'Informe o nome', apoio: 'Como no documento' },
  { id: 'select', papel: 'combobox', nome: 'País', erro: 'Escolha o país' },
  { id: 'checkbox', papel: 'checkbox', nome: 'Aceito', erro: 'Aceite para continuar' },
  { id: 'switch', papel: 'switch', nome: 'Avisos', erro: 'Ligue os avisos' },
  { id: 'slider', papel: 'slider', nome: 'Volume', erro: 'Aumente o volume' },
  { id: 'radio', papel: 'radiogroup', nome: 'Cor', erro: 'Escolha a cor' },
];

async function main() {
  if (!args.includes('--sem-build')) {
    execFileSync('npx', ['nx', 'run', 'eval-contrato-formulario:bundle'], { cwd: ROOT, stdio: 'inherit' });
  }
  const server = await servir();
  const browser = await chromium.launch();
  try {
    const page = await (await browser.newContext()).newPage();
    page.setDefaultTimeout(5000);
    const erros = [];
    page.on('pageerror', (e) => erros.push(e.message));
    const cdp = await page.context().newCDPSession(page);
    const abrir = async () => {
      await page.goto(`http://127.0.0.1:${PORT}`);
      await page.waitForSelector('#ligados md-checkbox');
      await page.waitForTimeout(500);
    };

    // O que o navegador entrega ao leitor de tela para o elemento em foco. Num
    // rádio, nome e erro da pergunta são os do grupo em volta.
    const emFoco = async () => {
      await page.waitForTimeout(250);
      const { nodes } = await cdp.send('Accessibility.getFullAXTree');
      const porId = new Map(nodes.map((n) => [n.nodeId, n]));
      const prop = (n, nome) => n.properties?.find((p) => p.name === nome)?.value.value;
      let no = nodes.find((n) => prop(n, 'focused') && n.role?.value !== 'RootWebArea');
      if (no?.role.value === 'radio') {
        while (no && no.role?.value !== 'radiogroup') no = porId.get(no.parentId);
      }
      if (!no) return null;
      return {
        papel: no.role.value,
        nome: no.name?.value ?? '',
        descricao: (no.description?.value ?? '').trim(),
        invalido: String(prop(no, 'invalid') ?? 'false') === 'true',
      };
    };
    // Texto que se vê na tela, dentro ou fora do shadow DOM.
    const visivel = (id, texto) => page.locator(`#${id}`).getByText(texto).filter({ visible: true }).count();
    const focar = async (seletor) => {
      await page.locator(seletor).first().focus();
      return emFoco();
    };

    // ── sair do campo com Tab mostra o erro ─────────────────────────────
    await abrir();
    for (const c of CONTROLES) {
      await page.keyboard.press('Tab');
      conferir(`${c.id}: em foco pela 1ª vez, sem erro`, await emFoco(), {
        papel: c.papel, nome: c.nome, descricao: c.apoio ?? '', invalido: false,
      });
    }
    await page.keyboard.press('Tab');
    await page.waitForTimeout(250);
    for (const c of CONTROLES) {
      conferir(`${c.id}: saiu com Tab, mensagem na tela`, await visivel(c.id, c.erro), 1);
    }
    conferir('input: (blurred) continua emitindo uma vez', await page.locator('#saidas').textContent(), '1');

    // ── enviar foca o primeiro inválido, com a mensagem ligada a ele ────
    const corrigir = {
      input: async () => {
        await page.keyboard.type('An');
        conferir('input: a mensagem acompanha a validação', (await emFoco()).descricao, 'Mínimo de 3 letras');
        await page.keyboard.type('a');
      },
      select: async () => {
        await page.keyboard.press('Enter');
        await page.waitForTimeout(500);
        await page.locator('#select md-select-option[value=br]').click();
        await page.waitForTimeout(500);
      },
      checkbox: () => page.keyboard.press('Space'),
      switch: () => page.keyboard.press('Space'),
      slider: () => page.keyboard.press('ArrowRight'),
      radio: () => page.keyboard.press('Space'),
    };
    await abrir();
    for (const c of CONTROLES) {
      await page.locator('#enviar').click();
      conferir(`${c.id}: enviar leva o foco até ele, com o erro`, await emFoco(), {
        papel: c.papel, nome: c.nome, descricao: c.erro, invalido: true,
      });
      // Sem o foco no lugar certo a correção não acontece: registra e segue.
      await corrigir[c.id]().catch(() => conferir(`${c.id}: dá para corrigir a partir do foco`, false, true));
      conferir(`${c.id}: corrigido, o erro sai`, await emFoco(), {
        papel: c.papel, nome: c.nome, descricao: c.apoio ?? '', invalido: false,
      });
      conferir(`${c.id}: corrigido, a mensagem some da tela`, await visivel(c.id, c.erro), 0);
    }

    // ── rótulo de cada opção do grupo ───────────────────────────────────
    const { nodes } = await cdp.send('Accessibility.getFullAXTree');
    const opcoes = nodes.filter((n) => n.role?.value === 'radio').map((n) => n.name?.value).filter((n) => n !== 'Opção');
    conferir('radio: cada opção tem nome próprio', opcoes, ['Azul', 'Verde']);

    // ── nomes antigos e novos ───────────────────────────────────────────
    const leitura = async (id) => {
      const { nome, descricao, invalido } = (await focar(`#${id} input`)) ?? {};
      return [nome, descricao, invalido];
    };
    conferir('errorMessage à mão, sem formulário', await leitura('manual'), ['Manual', 'Mensagem passada à mão', true]);
    await page.locator('#tocar').click();
    conferir('errorMessage à mão vence a da validação', await leitura('manual-ligado'), ['Manual ligado', 'A minha mensagem', true]);
    conferir('errorText', await leitura('error-text'), ['Texto de erro', 'Erro por errorText', true]);
    conferir('hint', await leitura('hint'), ['Dica', 'Dica pelo nome antigo', false]);
    conferir('supportingText', await leitura('supporting'), ['Apoio', 'Dica pelo nome novo', false]);
    conferir('input: ariaLabel', await leitura('input-aria'), ['Nome acessível do campo', '', false]);
    conferir('input: variante filled', await leitura('filled'), ['Preenchido', 'Preencha o campo', true]);
    conferir('input: erro sem mensagem marca inválido', await leitura('sem-mensagem'), ['Sem mensagem', '', true]);
    const lista = async (id) => {
      const { nome, descricao, invalido } = (await focar(`#${id} [role=combobox]`)) ?? {};
      return [nome, descricao, invalido];
    };
    conferir('select: ariaLabel', await lista('select-aria'), ['Nome acessível da lista', '', false]);
    conferir('select: outlined', await lista('select-variante'), ['Variante', 'Escolha uma opção', true]);
    await page.locator('#trocar-variante').click();
    await page.waitForTimeout(300);
    conferir('select: trocar a variante mantém o erro', await lista('select-variante'), ['Variante', 'Escolha uma opção', true]);
    for (const ponta of ['start', 'end']) {
      const { descricao, invalido } = (await focar(`#faixa input.${ponta}`)) ?? {};
      conferir(`slider em faixa: ponta ${ponta}`, [descricao, invalido], ['Faixa larga demais', true]);
    }

    // ── Enter envia o formulário em volta ───────────────────────────────
    const registrado = async (acao) => {
      const ler = async () => (await page.locator('#envios').textContent()).split(' ').filter(Boolean);
      const antes = (await ler()).length;
      await acao();
      await page.waitForTimeout(250);
      return (await ler()).slice(antes);
    };
    const enterEm = (seletor) => () => page.locator(seletor).press('Enter');
    const ENVIOU = ['clicked', 'submit:completo'];
    conferir('enter: iu-input envia uma vez, pelo iu-button', await registrado(enterEm('#e-texto input')), ['entered', ...ENVIOU]);
    conferir(
      'enter: o foco continua no campo',
      await page.evaluate(() => document.activeElement.closest('iu-input')?.id),
      'e-texto',
    );
    conferir('enter: variante filled', await registrado(enterEm('#e-filled input')), ENVIOU);
    conferir('enter: campo de senha', await registrado(enterEm('#e-senha input')), ENVIOU);
    conferir('enter: botão de mostrar a senha não envia', await registrado(enterEm('#e-senha md-icon-button button')), []);
    conferir('clique em mostrar a senha não envia', await registrado(() => page.locator('#e-senha md-icon-button').click()), []);
    conferir('enter: textarea não envia', await registrado(enterEm('#e-area textarea')), []);
    conferir('enter: checkbox envia', await registrado(enterEm('#e-checkbox input')), ENVIOU);
    conferir('enter: radio envia', await registrado(enterEm('#e-radio md-radio')), ENVIOU);
    conferir('enter: switch liga, não envia', [
      await registrado(enterEm('#e-switch input')),
      await page.locator('#e-switch md-switch').evaluate((el) => el.selected),
    ], [[], true]);
    conferir('enter: select abre, não envia', [
      await registrado(enterEm('#e-select [role=combobox]')),
      await page.locator('#e-select md-outlined-select').evaluate((el) => el.open),
    ], [[], true]);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);

    const composicao = (init) => () =>
      page.locator('#e-texto input').evaluate(
        (el, i) => el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true, cancelable: true, ...i })),
        init,
      );
    conferir('enter: durante composição de texto não envia', await registrado(composicao({ isComposing: true })), ['entered']);
    await page.locator('#e-texto input').focus();
    const tecla229 = () => cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 229 });
    conferir('enter: tecla 229 (fim de composição) não envia', await registrado(tecla229), ['entered']);

    const botao = page.locator('#e-enviar md-filled-button');
    conferir('iu-button submit: clique envia', await registrado(() => botao.click()), ENVIOU);
    conferir('iu-button submit: Enter envia', await registrado(() => botao.press('Enter')), ENVIOU);
    conferir('iu-button submit: Espaço envia', await registrado(() => botao.press('Space')), ENVIOU);
    conferir('iu-icon-button: clique não envia', await registrado(() => page.locator('#completo > iu-icon-button').click()), ['limpar']);

    for (const [id, nome] of [['travar', 'desabilitado'], ['carregar', 'carregando']]) {
      await page.locator(`#${id}`).click();
      conferir(`enter: botão ${nome} não envia`, await registrado(enterEm('#e-texto input')), ['entered']);
      conferir(`enter: botão ${nome} não envia pelo checkbox`, await registrado(enterEm('#e-checkbox input')), []);
      conferir(`iu-button ${nome}: clique não envia`, await registrado(() => botao.click({ force: true })), []);
      // Carregando, o botão continua focável; desabilitado, não recebe a tecla.
      conferir(`iu-button ${nome}: Enter nele não envia`, await registrado(async () => {
        await botao.evaluate((el) => el.focus());
        if (id === 'carregar') await page.keyboard.press('Enter');
      }), []);
      await page.locator(`#${id}`).click();
    }
    conferir('enter: botão nativo', await registrado(enterEm('#e-nativo input')), ['submit:nativo']);
    conferir('enter: sem botão, campo único envia', await registrado(enterEm('#e-um input')), ['submit:um-campo']);
    conferir('enter: sem botão, dois campos não enviam', await registrado(enterEm('#e-dois input')), []);

    // A faixa fica de fora: o `md-slider` põe `tabindex=1` na ponta inicial por dentro.
    const axe = await new AxeBuilder({ page }).exclude('#faixa').analyze();
    conferir('axe sem violação', axe.violations.map((v) => `${v.id}: ${v.nodes[0].target}`), []);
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
