# Exemplo mínimo — formulário com 3 componentes

App Angular standalone, independente do monorepo, que usa 3 componentes do
`@israelclucena/core` (`iu-input`, `iu-checkbox`, `iu-button`) num formulário
simples. Serve como "StackBlitz local": uma pasta copiável que qualquer
consumidor abre, builda e lê para entender o padrão de uso real — sem depender
do Nx nem do workspace do monorepo.

Não compila contra os `libs/` do monorepo (que teriam paths TS internos, não
reais para um consumidor externo). Compila contra o **pacote empacotado**
(`npm pack` do `dist/libs/core`), exatamente como alguém que instala a lib via
npm.

## Rodar (3 passos, a partir da raiz do repo)

```bash
# 1. gera dist/libs/core (o publishable build da lib)
npx nx run core:build-publishable

# 2. empacota e coloca o tarball dentro deste exemplo
(cd dist/libs/core && npm pack --pack-destination ../../../examples/formulario-minimo)

# 3. instala (via o tarball, não o registry — a lib ainda não foi publicada) e builda
cd examples/formulario-minimo
npm install
npm run build
```

Ou tudo de uma vez com o script incluído:

```bash
bash examples/formulario-minimo/run-example.sh
```

Saída esperada: `Application bundle generation complete.`, sem erro, em
`examples/formulario-minimo/dist/formulario-minimo/browser`.

## O que o exemplo mostra

- `src/app/app.ts` / `app.html`: formulário com `iu-input` (two-way binding via
  `[(value)]`), `iu-checkbox` (estado via `signal` + `(change)`) e `iu-button`
  (`type="submit"`, `[disabled]` ligado ao estado do checkbox).
- `package.json`: dependência `@israelclucena/core` por **caminho de arquivo**
  para o tarball (`file:./israelclucena-core-0.1.0.tgz`) — o mesmo artefacto
  que seria publicado no npm, não os fontes do monorepo.
- `@angular/forms` e `@angular/router` **não** aparecem nas dependências
  deste `package.json`, mesmo o bundle principal da lib
  (`israelclucena-core.mjs`) importando os dois (usados por outros
  componentes do mesmo entry point, ex. signal forms e páginas de erro) —
  desde que `libs/core/package.json` passou a declará-los como
  `peerDependencies`, o `npm install` auto-instala ambos junto com
  `@israelclucena/core` (peer dep, npm 7+), sem passo manual.

## O que NÃO está aqui (por design, fica fora do git)

`node_modules/`, `dist/`, `package-lock.json` e o `*.tgz` do passo 2 — gerados
pelo script, nunca comitados (`.gitignore` deste diretório).
