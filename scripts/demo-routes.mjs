#!/usr/bin/env node
// Fonte única das rotas da demo: lê apps/demo/src/app/app.routes.ts e extrai
// os `path:` declarados, na ordem do arquivo. Nenhum script deve manter uma
// lista de rotas escrita à mão — rota nova em app.routes.ts entra sozinha em
// todo consumidor deste helper (smoke-pages-demo.mjs, eval de a11y, etc).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROUTES_FILE_PADRAO = join(ROOT, 'apps/demo/src/app/app.routes.ts');

/**
 * @param {string} [arquivo]
 * @returns {string[]} caminhos absolutos ('/', '/showcase', ...), sem barra final
 */
export function lerRotasDaDemo(arquivo = ROUTES_FILE_PADRAO) {
  const src = readFileSync(arquivo, 'utf8');
  const paths = [...src.matchAll(/path:\s*'([^']*)'/g)].map((m) => m[1]);
  if (paths.length === 0) {
    throw new Error(`nenhuma rota encontrada em ${arquivo}`);
  }
  // rota coringa (ex.: '**' de página 404) não é uma URL navegável — fora do escopo deste helper
  return paths.filter((p) => !p.includes('*')).map((p) => (p === '' ? '/' : `/${p}`));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(lerRotasDaDemo().join('\n'));
}
