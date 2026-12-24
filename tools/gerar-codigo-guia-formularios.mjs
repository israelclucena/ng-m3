#!/usr/bin/env node
// Copia, sem mudar nada, os componentes que a página /guia-formularios executa
// (apps/demo/src/app/guia-formularios/exemplos/*.ts) para o texto que ela mostra
// e copia. guia-formularios.spec.ts falha se os dois divergirem.
//
// Uso: node tools/gerar-codigo-guia-formularios.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PAGINA = join(dirname(fileURLToPath(import.meta.url)), '../apps/demo/src/app/guia-formularios');
const SAIDA = join(PAGINA, 'guia-formularios-codigo.generated.ts');

const itens = readdirSync(join(PAGINA, 'exemplos'))
  .sort()
  .map((arquivo) => {
    const codigo = readFileSync(join(PAGINA, 'exemplos', arquivo), 'utf8');
    return `  ${JSON.stringify(arquivo.replace(/\.ts$/, ''))}: ${JSON.stringify(codigo)},\n`;
  });

writeFileSync(
  SAIDA,
  `// GERADO por tools/gerar-codigo-guia-formularios.mjs — não editar à mão.
export const GUIA_FORMULARIOS_CODIGO = {
${itens.join('')}} as const;
`,
);
console.log(`Gerado: ${SAIDA}`);
