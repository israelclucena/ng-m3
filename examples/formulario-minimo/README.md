# Exemplo mínimo — formulário com 3 componentes

App Angular standalone, independente do monorepo, que usa 3 componentes do
`ng-m3` (`iu-input`, `iu-checkbox`, `iu-button`) num formulário
simples. Serve como "StackBlitz local": uma pasta copiável que qualquer
consumidor abre, builda e lê para entender o padrão de uso real — sem depender
do Nx nem do workspace do monorepo.

Não compila contra os `libs/` do monorepo (que teriam paths TS internos, não
reais para um consumidor externo). Compila contra `ng-m3` instalado do
**registro npm** (`npm install ng-m3`), exatamente como qualquer consumidor
externo faria.

## Rodar (2 passos, a partir desta pasta)

```bash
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
- `package.json`: dependência `ng-m3` por **versão do registro npm**
  (`"ng-m3": "^0.1.0"`), não por caminho local nem tarball — o `npm install`
  busca o pacote publicado em `registry.npmjs.org`, igual a qualquer app novo
  que rode `npm i ng-m3`.
- `@angular/forms` e `@angular/router` **não** aparecem nas dependências
  deste `package.json`, mesmo o bundle principal da lib
  (`ng-m3.mjs`) importando os dois (usados por outros
  componentes do mesmo entry point, ex. signal forms e páginas de erro) —
  como `ng-m3` os declara como `peerDependencies`, o `npm install` auto-instala
  ambos junto com `ng-m3` (peer dep, npm 7+), sem passo manual.

## O que NÃO está aqui (por design, fica fora do git)

`node_modules/`, `dist/` e `package-lock.json` — gerados pelo `npm install`,
nunca comitados (`.gitignore` deste diretório).
