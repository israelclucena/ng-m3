#!/usr/bin/env node
/**
 * check-readme-examples.mjs — proves libs/core/README.md's code blocks are
 * not lying.
 *
 * Why this exists: a published npm README can drift from the real API
 * (wrong selector, wrong input name, a variant that doesn't exist) and
 * nothing catches it — the README isn't compiled, isn't linted, isn't
 * tested. `nx test core` mounts components via Jest/TestBed JIT, which does
 * NOT run Angular's template type-checker (strictTemplates) — a bad
 * `variant="filled"` binding mounts fine under Jest and only shows up in a
 * real AOT-style compile. So this script does two things:
 *
 *   1. Extracts every marked TypeScript block from the README and diffs it
 *      against the matching spec file under
 *      libs/core/src/lib/readme-examples/, failing if they've drifted apart
 *      or a block has no spec at all — this guarantees the text a developer
 *      reads in the README is the exact text that gets compiled below.
 *   2. Runs `ngc` (the real Angular AOT compiler, via
 *      libs/core/tsconfig.readme-examples.json, which inherits
 *      strictTemplates from libs/core/tsconfig.json) over those spec files
 *      and fails if ngc reports any TS/NG error.
 *
 * Marking convention:
 *   - In README.md, put `<!-- readme-example:id=<ID> -->` on its own line
 *     immediately before the opening ``` fence of a ```typescript/```ts
 *     block.
 *   - In libs/core/src/lib/readme-examples/<ID>.spec.ts, wrap the mirrored
 *     code in one or more `// README-EXAMPLE:START` / `// README-EXAMPLE:END`
 *     region pairs. Multiple regions are concatenated (joined by a blank
 *     line, in file order) and dedented before comparison, so a snippet
 *     can be split around scaffolding (e.g. a class declaration) that
 *     isn't part of the README text itself.
 *
 * Usage: node scripts/check-readme-examples.mjs
 * Exit codes: 0 = every block matches its spec AND ngc compiles clean; 1 = otherwise.
 */

import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '..');
const readmePath = resolve(repoRoot, 'libs/core/README.md');
const examplesDir = resolve(repoRoot, 'libs/core/src/lib/readme-examples');

function dedent(text) {
  const lines = text.split('\n');
  const indents = lines
    .filter((l) => l.trim().length > 0)
    .map((l) => l.match(/^[ \t]*/)[0].length);
  const min = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(min)).join('\n');
}

function extractReadmeBlocks(markdown) {
  const markerRe = /<!--\s*readme-example:id=([a-z0-9-]+)\s*-->\s*\n```(?:typescript|ts)\n([\s\S]*?)\n```/g;
  const blocks = new Map();
  let match;
  while ((match = markerRe.exec(markdown)) !== null) {
    const [, id, code] = match;
    if (blocks.has(id)) {
      throw new Error(`duplicate readme-example id "${id}" in README.md`);
    }
    blocks.set(id, code.trim());
  }
  return blocks;
}

function extractSpecRegions(source) {
  const regionRe = /\/\/ README-EXAMPLE:START\n([\s\S]*?)\/\/ README-EXAMPLE:END/g;
  const regions = [];
  let match;
  while ((match = regionRe.exec(source)) !== null) {
    regions.push(dedent(match[1].replace(/\n$/, '')));
  }
  return regions;
}

function main() {
  const markdown = readFileSync(readmePath, 'utf8');
  const readmeBlocks = extractReadmeBlocks(markdown);

  if (readmeBlocks.size === 0) {
    console.error('check-readme-examples: found 0 marked blocks in README.md — check the markers.');
    process.exit(1);
  }

  const results = [];
  let failures = 0;

  for (const [id, readmeCode] of readmeBlocks) {
    const specPath = resolve(examplesDir, `${id}.spec.ts`);
    if (!existsSync(specPath)) {
      results.push({ id, ok: false, reason: `no spec file at libs/core/src/lib/readme-examples/${id}.spec.ts` });
      failures++;
      continue;
    }
    const specSource = readFileSync(specPath, 'utf8');
    const regions = extractSpecRegions(specSource);
    if (regions.length === 0) {
      results.push({ id, ok: false, reason: `${id}.spec.ts has no README-EXAMPLE:START/END region` });
      failures++;
      continue;
    }
    const specCode = regions.join('\n\n').trim();
    if (specCode !== readmeCode) {
      results.push({ id, ok: false, reason: 'README block and spec mirror have drifted apart', readmeCode, specCode });
      failures++;
      continue;
    }
    results.push({ id, ok: true });
  }

  console.log(`check-readme-examples: ${readmeBlocks.size} blocos no README, ${readmeBlocks.size - failures} com espelho fiel em spec.`);
  for (const r of results) {
    if (r.ok) {
      console.log(`  OK   ${r.id}`);
    } else {
      console.log(`  FAIL ${r.id} — ${r.reason}`);
      if (r.readmeCode !== undefined) {
        console.log('    --- README ---');
        console.log(r.readmeCode.split('\n').map((l) => '    ' + l).join('\n'));
        console.log('    --- spec ---');
        console.log(r.specCode.split('\n').map((l) => '    ' + l).join('\n'));
      }
    }
  }

  if (failures > 0) {
    console.error(`\ncheck-readme-examples: FAIL — ${failures} bloco(s) do README sem espelho fiel.`);
    process.exit(1);
  }

  console.log('\ncheck-readme-examples: espelhos OK. Compilando com ngc (strictTemplates)...\n');

  const ngc = spawnSync(
    resolve(repoRoot, 'node_modules/.bin/ngc'),
    ['-p', resolve(repoRoot, 'libs/core/tsconfig.readme-examples.json')],
    { encoding: 'utf8', cwd: repoRoot }
  );
  const ngcOutput = `${ngc.stdout || ''}${ngc.stderr || ''}`;
  console.log(ngcOutput.trim());

  // eslint-disable-next-line no-control-regex
  const plainOutput = ngcOutput.replace(/\x1b\[[0-9;]*m/g, '');
  const erroredIds = new Set();
  for (const id of readmeBlocks.keys()) {
    const re = new RegExp(`readme-examples/${id}\\.spec\\.ts[^\\n]*error TS`);
    if (re.test(plainOutput)) erroredIds.add(id);
  }

  const compiled = readmeBlocks.size - erroredIds.size;
  console.log(`\ncheck-readme-examples: ${readmeBlocks.size} blocos no README, ${compiled} compilam (ngc exit ${ngc.status}).`);

  if (ngc.status !== 0) {
    console.error(`check-readme-examples: FAIL — ngc reportou erro em: ${[...erroredIds].join(', ') || '(ver saída acima)'}`);
    process.exit(1);
  }

  console.log('check-readme-examples: OK — todo bloco do README compila de verdade (ngc, strictTemplates) e tem espelho idêntico coberto por nx test core.');
}

main();
