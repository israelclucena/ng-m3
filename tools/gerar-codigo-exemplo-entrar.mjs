#!/usr/bin/env node
// Gera apps/demo/src/app/exemplo-entrar/exemplo-entrar-codigo.generated.ts
// a partir do HTML real da página /exemplo-entrar — o trecho exibido/
// copiado nunca é digitado à mão num segundo lugar.
//
// Mesma mecânica de tools/gerar-codigo-cadastro-exemplo.mjs (fonte única já
// usada pelas outras páginas): lê o bloco `@case ('entrar') { ... }` de
// exemplo-entrar.html com a mesma função extrairBlocoCase, e resolve o
// import de cada `iu-*` usado no trecho a partir do `selector:` real do
// componente em libs/core.
//
// Diferença dos geradores mais antigos: iu-button e iu-input migraram do
// barrel `libs/core/src/lib/components` pros entry points próprios
// (libs/core/button, libs/core/input), então o mapa de seletor→classe
// escaneia os dois tipos de pasta.
//
// Uso:
//   node tools/gerar-codigo-exemplo-entrar.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extrairBlocoCase, extrairSeletores } from '../apps/demo/src/app/showcase/vitrine-codigo-extrator.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const COMPONENTS_ROOTS = [
  join(ROOT, 'libs/core/src/lib/components'),
  join(ROOT, 'libs/core/button/src/lib'),
  join(ROOT, 'libs/core/chip/src/lib'),
  join(ROOT, 'libs/core/input/src/lib'),
  join(ROOT, 'libs/core/data-table/src/lib'),
  join(ROOT, 'libs/core/stepper/src/lib'),
];
const PAGE_HTML = join(ROOT, 'apps/demo/src/app/exemplo-entrar/exemplo-entrar.html');
const OUT_FILE = join(ROOT, 'apps/demo/src/app/exemplo-entrar/exemplo-entrar-codigo.generated.ts');
const CASE_ID = 'entrar';

function construirMapaSeletorParaClasse() {
  const mapa = new Map();
  for (const raiz of COMPONENTS_ROOTS) {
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
      throw new Error(`Seletor '${tag}' usado na página não tem componente Angular correspondente em libs/core.`);
    }
    if (!classes.includes(classe)) classes.push(classe);
  }
  if (classes.length === 0) return '';
  return `import { ${classes.join(', ')} } from 'ng-m3';`;
}

function main() {
  const html = readFileSync(PAGE_HTML, 'utf-8');
  const mapaSeletorParaClasse = construirMapaSeletorParaClasse();

  const template = extrairBlocoCase(html, CASE_ID);
  const importLine = construirImportLine(template, mapaSeletorParaClasse);
  const code = importLine ? `${importLine}\n\n${template}` : template;

  const geradoEm = new Date().toISOString();
  const conteudo = `// GERADO por tools/gerar-codigo-exemplo-entrar.mjs — não editar à mão.
// Para regenerar: node tools/gerar-codigo-exemplo-entrar.mjs
// Última geração: ${geradoEm}
//
// template/code vêm do próprio apps/demo/src/app/exemplo-entrar/exemplo-entrar.html
// (bloco @case que a página realmente compila) — nunca digitados aqui.
// importLine vem do selector: real de cada componente em libs/core.
export interface CodigoExemploEntrar {
  readonly template: string;
  readonly importLine: string;
  readonly code: string;
}

export const EXEMPLO_ENTRAR_CODIGO: CodigoExemploEntrar = {
  template: ${JSON.stringify(template)},
  importLine: ${JSON.stringify(importLine)},
  code: ${JSON.stringify(code)},
};
`;

  writeFileSync(OUT_FILE, conteudo);
  console.log(`Gerado: ${OUT_FILE}`);
}

main();
