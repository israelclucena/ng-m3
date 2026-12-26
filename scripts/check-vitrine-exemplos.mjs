#!/usr/bin/env node
// Confere que o código copiado da vitrine compila sozinho, como está.
//
// Lê cada `code` de showcase-codigo.generated.ts, grava num arquivo .ts e roda o
// compilador do Angular (ngc, strictTemplates) sobre eles, sem acrescentar nada.
//
// Uso: node scripts/check-vitrine-exemplos.mjs
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const gerado = readFileSync(join(ROOT, 'apps/demo/src/app/showcase/showcase-codigo.generated.ts'), 'utf8');
const exemplos = [...gerado.matchAll(/^ {2}("[a-z-]+"): \{[\s\S]*?^ {4}code: ("(?:\\.|[^"\\])*"),$/gm)].map(
  ([, id, code]) => ({ id: JSON.parse(id), code: JSON.parse(code) }),
);
if (exemplos.length !== 11) {
  console.error(`check-vitrine-exemplos: achei ${exemplos.length} exemplos, esperava 11.`);
  process.exit(1);
}

mkdirSync(join(ROOT, 'tmp'), { recursive: true });
const pasta = mkdtempSync(join(ROOT, 'tmp/vitrine-'));
try {
  for (const { id, code } of exemplos) writeFileSync(join(pasta, `${id}.ts`), `${code}\n`);
  writeFileSync(
    join(pasta, 'tsconfig.json'),
    JSON.stringify({
      extends: '../../libs/core/tsconfig.json',
      compilerOptions: { noEmit: true, types: [] },
      files: exemplos.map(({ id }) => `${id}.ts`),
      include: [],
      references: [],
    }),
  );
  const ngc = spawnSync(join(ROOT, 'node_modules/.bin/ngc'), ['-p', join(pasta, 'tsconfig.json')], {
    encoding: 'utf8',
    cwd: ROOT,
  });
  if (ngc.status !== 0) {
    console.error(`${ngc.stdout}${ngc.stderr}`.trim());
    console.error('\ncheck-vitrine-exemplos: FALHOU — o código copiado da vitrine não compila.');
    process.exitCode = 1;
  } else {
    console.log(`check-vitrine-exemplos: OK — os ${exemplos.length} exemplos da vitrine compilam como estão.`);
  }
} finally {
  rmSync(pasta, { recursive: true, force: true });
}
