#!/usr/bin/env node
// Gera/verifica a tabela "Vitrine /showcase" do README.md raiz a partir dos
// MESMOS dados que alimentam a vitrine /showcase (apps/demo):
//
//   - id + title: apps/demo/src/app/showcase/showcase.ts (SHOWCASE_ITEMS)
//   - seletor: @Component({ selector: ... }) do próprio
//     libs/core/src/lib/components/<id>/<id>.component.ts (fonte real, não
//     repetido à mão)
//   - selos (teste/acessibilidade/exemplo): apps/demo/src/app/showcase/
//     showcase-selos.generated.ts (SHOWCASE_SELOS, já gerado por
//     tools/gerar-selos-vitrine.mjs a partir de dados reais do repo)
//
// Nenhuma linha da tabela é digitada à mão — tudo vem de ler estes 3 pontos.
//
// Uso:
//   node tools/gerar-tabela-componentes-readme.mjs          # escreve o README
//   node tools/gerar-tabela-componentes-readme.mjs --check  # só verifica;
//     exit 1 se a tabela commitada estiver desatualizada (CI/eval).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHOWCASE_TS = join(ROOT, 'apps/demo/src/app/showcase/showcase.ts');
const SELOS_TS = join(ROOT, 'apps/demo/src/app/showcase/showcase-selos.generated.ts');
const COMPONENTS_DIR = join(ROOT, 'libs/core/src/lib/components');
const README = join(ROOT, 'README.md');

const MARCADOR_INICIO = '<!-- TABELA-VITRINE:INICIO (gerado por tools/gerar-tabela-componentes-readme.mjs — não editar à mão) -->';
const MARCADOR_FIM = '<!-- TABELA-VITRINE:FIM -->';

function extrairItensShowcase(conteudo) {
  const re = /id:\s*'([^']+)',\s*\n\s*title:\s*'([^']+)',/g;
  const itens = [];
  let m;
  while ((m = re.exec(conteudo)) !== null) {
    itens.push({ id: m[1], title: m[2] });
  }
  if (itens.length === 0) {
    throw new Error(`nenhum item encontrado em ${SHOWCASE_TS} — regex desalinhou com SHOWCASE_ITEMS`);
  }
  return itens;
}

function extrairSelos(conteudo) {
  const re = /"([^"]+)":\s*\{\s*temTeste:\s*(true|false),\s*temExemplo:\s*(true|false),\s*passaAxe:\s*(true|false|null),\s*violacoesAxe:\s*(-?\d+|null)\s*\}/g;
  const selos = {};
  let m;
  while ((m = re.exec(conteudo)) !== null) {
    selos[m[1]] = {
      temTeste: m[2] === 'true',
      temExemplo: m[3] === 'true',
      passaAxe: m[4] === 'true' ? true : m[4] === 'false' ? false : null,
    };
  }
  return selos;
}

function selectorDoComponente(id) {
  // button, chip e input têm ponto de entrada próprio, fora de src/lib/components
  const arquivo = [
    join(COMPONENTS_DIR, id, `${id}.component.ts`),
    join(ROOT, 'libs/core', id, 'src/lib', id, `${id}.component.ts`),
  ].find((caminho) => existsSync(caminho));
  if (!arquivo) {
    throw new Error(`componente da vitrine "${id}" não encontrado em libs/core`);
  }
  const conteudo = readFileSync(arquivo, 'utf8');
  const m = conteudo.match(/selector:\s*'([^']+)'/);
  if (!m) {
    throw new Error(`"${arquivo}" não declara selector:`);
  }
  return m[1];
}

function selo(valor) {
  if (valor === null) return '—';
  return valor ? '✅' : '❌';
}

function gerarTabela() {
  const itens = extrairItensShowcase(readFileSync(SHOWCASE_TS, 'utf8'));
  const selos = extrairSelos(readFileSync(SELOS_TS, 'utf8'));

  const linhas = itens.map(({ id, title }) => {
    const s = selos[id];
    if (!s) {
      throw new Error(`"${id}" está em SHOWCASE_ITEMS mas não tem selo em showcase-selos.generated.ts`);
    }
    const seletor = selectorDoComponente(id);
    return `| \`${seletor}\` | ${title} | ${selo(s.temTeste)} | ${selo(s.passaAxe)} | ${selo(s.temExemplo)} |`;
  });

  return [
    '| Seletor | Componente | Teste | Acessibilidade | Exemplo |',
    '|---|---|---|---|---|',
    ...linhas,
  ].join('\n');
}

function blocoCompleto(tabela) {
  return `${MARCADOR_INICIO}\n${tabela}\n${MARCADOR_FIM}`;
}

function localizarBloco(readmeConteudo) {
  const inicio = readmeConteudo.indexOf(MARCADOR_INICIO);
  const fim = readmeConteudo.indexOf(MARCADOR_FIM);
  if (inicio === -1 || fim === -1 || fim < inicio) {
    throw new Error(`marcadores da tabela não encontrados em ${README} — ver TABELA-VITRINE:INICIO/FIM`);
  }
  return { inicio, fim: fim + MARCADOR_FIM.length };
}

function main() {
  const check = process.argv.includes('--check');
  const tabela = gerarTabela();
  const bloco = blocoCompleto(tabela);
  const readmeAtual = readFileSync(README, 'utf8');
  const { inicio, fim } = localizarBloco(readmeAtual);
  const blocoAtual = readmeAtual.slice(inicio, fim);

  if (check) {
    if (blocoAtual === bloco) {
      console.log('OK: tabela de componentes do README bate com a vitrine /showcase.');
      process.exit(0);
    }
    console.error('FALHOU: tabela de componentes do README está desatualizada em relação à vitrine /showcase.');
    console.error('--- commitado ---');
    console.error(blocoAtual);
    console.error('--- esperado (fonte atual) ---');
    console.error(bloco);
    console.error('\nRode: node tools/gerar-tabela-componentes-readme.mjs');
    process.exit(1);
  }

  if (blocoAtual === bloco) {
    console.log('README já está sincronizado com a vitrine /showcase — nada a escrever.');
    return;
  }
  const novoReadme = readmeAtual.slice(0, inicio) + bloco + readmeAtual.slice(fim);
  writeFileSync(README, novoReadme);
  console.log(`escrito: ${README} (${tabela.split('\n').length - 2} componentes)`);
}

main();
