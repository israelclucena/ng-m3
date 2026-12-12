# Checklist — publicar `@israelclucena/core` no npm

Estado em 2026-12-11, branch local `patches/fila-aplicacao-6-2026-12-11`.
Nada foi publicado nem pushed — só build + dry-run, provado abaixo.

## ✅ O que já está pronto

- **CI correto:** `.github/workflows/release.yml` usa `pnpm/action-setup` +
  `registry-url: 'https://registry.npmjs.org/'` (bug do cache npm/pnpm das 2
  runs falhas de 2026-03 já corrigido desde o commit `bc78014`, maio/2026).
- **`.npmrc` sem override stale:** a linha
  `@israelclucena:registry=https://npm.pkg.github.com` foi removida (commit
  `c8a895c` nesta branch) — sem isso, `nx release publish` resolvia o scope
  pro GitHub Packages em vez do npmjs.com configurado no workflow.
- **`npm pack --dry-run` limpo:** `@israelclucena/core@0.1.0`, sem spec/test
  leak, exit 0.
- **`npm publish --dry-run` passa:** exit 0, `+ @israelclucena/core@0.1.0`.
  Único aviso é o esperado em dry-run ("requires you to be logged in... ") —
  não é erro, dry-run nunca autentica de verdade.
- **Versão inicial coerente:** `1.0.1` (nunca publicado) virou `0.1.0` —
  card `ng-m3-changelog-e-versao-inicial`. Ver `libs/core/CHANGELOG.md` e a
  secção "🧪 Estável vs Experimental" no `README.md`.
- **`repository.url` normalizado** (`git+https://...`) — eliminou o warning
  de auto-correção que o `npm publish` dava antes.
- **README com instalação/exemplo reais:** corrigido o nome do pacote
  (`@israel-ui/core` → `@israelclucena/core`, 5 ocorrências) no título,
  descrição, Quick Start e árvore de diretórios. O exemplo de import
  (`ButtonComponent`, `CardComponent` de `iu-button`/`iu-card`, prop `label`)
  foi confirmado contra o código real (`libs/core/src/index.ts` +
  `button.component.ts`/`card.component.ts`) — não é só texto, é exemplo que
  compila com a API atual.

## ❌ O que só o Israel pode decidir/fazer

1. **Secret `NPM_ACCESS_TOKEN`** no GitHub (Settings → Secrets → Actions do
   repo `israelclucena/ng-m3`) — token npm automation com permissão de
   publish pro scope `@israelclucena`. O token de leitura usado nesta
   investigação não vê secrets (403), então não dá pra confirmar se já
   existe ou se está válido.
2. **Confirmar o nome/escopo do pacote.** `@israelclucena/core` é o que está
   no `package.json` e no CI hoje — mas a entidade de memória antiga citava
   `@israel-ui/core` (nunca existiu de verdade, stale). Se quiser outro
   nome/escopo, é mudança de `package.json` + possivelmente `.npmrc`
   novamente, antes de qualquer tag.
3. **Decidir se quer publicar no registry npm público mesmo.**
   `ng-m3` está classificado como portfolio/showcase técnico, não produto —
   publicar `@israelclucena/core` publicamente é escolha de visibilidade,
   não obrigação técnica.
4. **Aplicar esta branch local + dar push de uma tag** (`v0.1.0` ou o que
   fizer sentido) — único jeito de testar o workflow fim-a-fim de verdade.
   Fora do mandato deste card (sem push, sem publish).
5. **`PUBLISH_INSTRUCTIONS.md`** documenta um fluxo antigo (GitHub Packages
   via PAT manual) que não é mais o caminho real; marcado como desatualizado
   nesta branch, mas não removido (histórico).

## Prova reproduzível

```bash
bash coding/ng-m3-audits/npm-publish-ready-eval.sh --root /home/claude/claude-projects/coding/repo/ng-m3
```
