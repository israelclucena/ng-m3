# Como fazer um release

1. Garantir que a `main` está verde no CI.
2. Atualizar `version` em `libs/core/package.json` e a entrada correspondente em
   `libs/core/CHANGELOG.md`, o único changelog do projeto.
3. Criar a tag com a mesma versão: `git tag vX.Y.Z`.
4. Enviar a tag: `git push origin vX.Y.Z`.
5. O workflow `release.yml` compila, testa e publica em
   [npmjs.com/package/ng-m3](https://www.npmjs.com/package/ng-m3).

Depois de publicar, revisar em `README.md` a seção "Limites conhecidos", que diz
o que ainda não está no npm.

## Versões em `0.x`

- patch (`0.1.x`): correções.
- minor (`0.x.0`): componentes novos ou mudança incompatível, descrita no changelog.
