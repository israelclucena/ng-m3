// Confere os READMEs contra o repositório, sem build nem navegador:
//   1. versão citada (Angular, TypeScript, Storybook, Nx) = package.json
//   2. link relativo aponta para um arquivo que existe
//   3. link da demo aponta para uma rota declarada em app.routes.ts
//
// Uso: node --test scripts/readme.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerRotasDaDemo } from './demo-routes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const READMES = ['README.md', 'libs/core/README.md'];
const DEMO = 'https://israelclucena.github.io/ng-m3';

const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const PACOTES = {
  Angular: '@angular/core',
  TypeScript: 'typescript',
  Storybook: 'storybook',
  Nx: 'nx',
};

const ler = (arquivo) => readFileSync(join(ROOT, arquivo), 'utf8');

/** Versões citadas: "Angular 22", "Angular 17+", "TypeScript 5.8", badge "angular-22-". */
function versoesCitadas(texto, nome) {
  const re = new RegExp(`\\b${nome}(?:\\*\\*)?[ -]v?(\\d+(?:\\.\\d+)*)`, 'gi');
  return [...texto.matchAll(re)].map((m) => m[1]);
}

function linksDe(texto) {
  return [
    ...texto.matchAll(/\]\(([^)\s]+)\)/g),
    ...texto.matchAll(/(?:href|src|srcset)="([^"]+)"/g),
  ].map((m) => m[1]);
}

for (const [nome, pacote] of Object.entries(PACOTES)) {
  test(`${nome}: versão citada nos READMEs bate com o package.json`, () => {
    const real = deps[pacote].replace(/^[^\d]*/, '');
    assert.ok(
      versoesCitadas(ler('README.md'), nome).length > 0,
      `README.md não cita a versão de ${nome}`,
    );
    for (const arquivo of READMES) {
      for (const citada of versoesCitadas(ler(arquivo), nome)) {
        assert.ok(
          `${real}.`.startsWith(`${citada}.`),
          `${arquivo} diz ${nome} ${citada}; package.json usa ${real}`,
        );
      }
    }
  });
}

for (const arquivo of READMES) {
  test(`${arquivo}: links relativos existem`, () => {
    const quebrados = linksDe(ler(arquivo))
      .filter((l) => !/^(https?:|#|mailto:)/.test(l))
      .filter((l) => !existsSync(join(ROOT, dirname(arquivo), l.split('#')[0])));
    assert.deepEqual(quebrados, []);
  });

  test(`${arquivo}: links da demo são rotas que existem`, () => {
    // O Storybook é publicado no mesmo site, fora do roteador da demo.
    const validas = new Set([...lerRotasDaDemo(), '/storybook']);
    const quebrados = linksDe(ler(arquivo))
      .filter((l) => l.startsWith(DEMO))
      .filter((l) => {
        const rota = l.slice(DEMO.length).split(/[?#]/)[0].replace(/\/$/, '');
        return !validas.has(rota || '/');
      });
    assert.deepEqual(quebrados, []);
  });
}
