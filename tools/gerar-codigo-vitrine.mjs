#!/usr/bin/env node
// Gera apps/demo/src/app/showcase/showcase-codigo.generated.ts a partir do
// HTML real da vitrine (/showcase) — o trecho exibido/copiado nunca é
// digitado à mão num segundo lugar.
//
// Para cada id em SHOWCASE_CODIGO_IDS:
//   - template:  bloco `@case ('<id>') { ... }` de showcase.html, lido pela
//                mesma função usada pelo teste de divergência
//                (vitrine-codigo-extrator.mjs) — é literalmente o markup
//                que a página compila, não uma cópia dele.
//   - importLine: `import { X, Y } from 'ng-m3';` — nomes de classe
//                 resolvidos a partir do `selector:` real de cada
//                 componente em libs/core (não é lista digitada à mão).
//   - code:       o componente inteiro, pronto para colar num arquivo .ts:
//                 imports, `schemas` quando há tag md-* e o estado que o
//                 template usa. scripts/check-vitrine-exemplos.mjs compila.
//
// Uso:
//   node tools/gerar-codigo-vitrine.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extrairBlocoCase, extrairSeletores } from '../apps/demo/src/app/showcase/vitrine-codigo-extrator.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const COMPONENTS_DIR = join(ROOT, 'libs/core/src/lib/components');
const SHOWCASE_HTML = join(ROOT, 'apps/demo/src/app/showcase/showcase.html');
const OUT_FILE = join(ROOT, 'apps/demo/src/app/showcase/showcase-codigo.generated.ts');

export const SHOWCASE_CODIGO_IDS = [
  'button', 'icon-button', 'card', 'checkbox', 'switch', 'input', 'select', 'tabs', 'chip', 'list', 'dialog',
];

/** Estado que o template do bloco usa e que o componente copiado precisa ter. */
const CORPO = { dialog: 'readonly showDialog = signal(false);' };

// button/chip/input moraram em pontos de entrada próprios
// (libs/core/button, libs/core/chip, libs/core/input) e
// saíram de libs/core/src/lib/components; sem isso, qualquer página com
// iu-button/iu-chip/iu-input quebra a geração ("Seletor 'iu-button' usado
// na página não tem componente Angular correspondente em libs/core.").
const EXTRA_COMPONENT_ROOTS = [
  join(ROOT, 'libs/core/button/src/lib'),
  join(ROOT, 'libs/core/chip/src/lib'),
  join(ROOT, 'libs/core/input/src/lib'),
  join(ROOT, 'libs/core/data-table/src/lib'),
  join(ROOT, 'libs/core/stepper/src/lib'),
];

function construirMapaSeletorParaClasse() {
  const mapa = new Map();
  for (const raiz of [COMPONENTS_DIR, ...EXTRA_COMPONENT_ROOTS]) {
    for (const dirComponente of readdirSync(raiz, { withFileTypes: true })) {
      if (!dirComponente.isDirectory()) continue;
      const dir = join(raiz, dirComponente.name);
      for (const arquivo of readdirSync(dir)) {
        if (!arquivo.endsWith('.component.ts')) continue;
        const conteudo = readFileSync(join(dir, arquivo), 'utf-8');
        const seletorMatch = conteudo.match(/selector:\s*'([a-z0-9-]+)'/);
        const classeMatch = conteudo.match(/export class (\w+)/);
        if (seletorMatch && classeMatch) {
          mapa.set(seletorMatch[1], classeMatch[1]);
        }
      }
    }
  }
  return mapa;
}

function construirImportLine(snippet, mapaSeletorParaClasse) {
  const classes = [];
  for (const tag of extrairSeletores(snippet)) {
    if (!tag.startsWith('iu-')) continue; // md-* vem registado globalmente por 'ng-m3', sem import próprio
    const classe = mapaSeletorParaClasse.get(tag);
    if (!classe) {
      throw new Error(`Seletor '${tag}' usado na vitrine não tem componente Angular correspondente em libs/core.`);
    }
    if (!classes.includes(classe)) classes.push(classe);
  }
  if (classes.length === 0) return '';
  return `import { ${classes.join(', ')} } from 'ng-m3';`;
}

function construirComponente(id, template, importLine) {
  const temMd = extrairSeletores(template).some((tag) => tag.startsWith('md-'));
  const corpo = CORPO[id];
  const doCore = [...(temMd ? ['CUSTOM_ELEMENTS_SCHEMA'] : []), 'Component', ...(corpo ? ['signal'] : [])];
  const classes = importLine.match(/\{ (.*) \}/)[1];
  const nome = id.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('');
  return [
    `import { ${doCore.join(', ')} } from '@angular/core';`,
    importLine,
    '',
    '@Component({',
    `  selector: 'app-exemplo-${id}',`,
    `  imports: [${classes}],`,
    ...(temMd ? ['  schemas: [CUSTOM_ELEMENTS_SCHEMA], // por causa das tags md-*'] : []),
    '  template: `',
    ...template.split('\n').map((l) => (l ? `    ${l}` : l)),
    '  `,',
    '})',
    corpo ? `export class Exemplo${nome}Component {\n  ${corpo}\n}` : `export class Exemplo${nome}Component {}`,
  ].join('\n');
}

function main() {
  const html = readFileSync(SHOWCASE_HTML, 'utf-8');
  const mapaSeletorParaClasse = construirMapaSeletorParaClasse();

  const entradas = SHOWCASE_CODIGO_IDS.map((id) => {
    const template = extrairBlocoCase(html, id);
    const importLine = construirImportLine(template, mapaSeletorParaClasse);
    const code = construirComponente(id, template, importLine);
    return { id, template, importLine, code };
  });

  const geradoEm = new Date().toISOString();
  const blocos = entradas.map(
    (e) =>
      `  ${JSON.stringify(e.id)}: {\n    template: ${JSON.stringify(e.template)},\n    importLine: ${JSON.stringify(e.importLine)},\n    code: ${JSON.stringify(e.code)},\n  },`,
  );

  const conteudo = `// GERADO por tools/gerar-codigo-vitrine.mjs — não editar à mão.
// Para regenerar: node tools/gerar-codigo-vitrine.mjs
// Última geração: ${geradoEm}
//
// template/code vêm do próprio apps/demo/src/app/showcase/showcase.html
// (bloco @case que a página realmente compila) — nunca digitados aqui.
// importLine vem do selector: real de cada componente em libs/core.
export interface CodigoVitrine {
  readonly template: string;
  readonly importLine: string;
  readonly code: string;
}

export const SHOWCASE_CODIGO: Readonly<Record<string, CodigoVitrine>> = {
${blocos.join('\n')}
};
`;

  writeFileSync(OUT_FILE, conteudo);
  console.log(`Gerado: ${OUT_FILE}`);
}

main();
