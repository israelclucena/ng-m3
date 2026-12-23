# Como fazer um release

1. Garantir que a `main` está verde no CI.
2. Atualizar `version` em `libs/core/package.json` e a entrada correspondente em
   `libs/core/CHANGELOG.md`, o único changelog do projeto.
3. Testar o pacote como quem instala do npm: `node scripts/check-package.mjs`.
4. Criar a tag com a mesma versão: `git tag vX.Y.Z`.
5. Enviar a tag: `git push origin vX.Y.Z`.
6. O workflow `release.yml` repete o teste do passo 3, confere que a tag é a
   versão do pacote e só então publica o mesmo `.tgz` em
   [npmjs.com/package/ng-m3](https://www.npmjs.com/package/ng-m3). Versão com
   sufixo (`X.Y.Z-beta.N`) sai na dist-tag `beta`, não na `latest`.

Depois de publicar, revisar em `README.md` a seção "Limites conhecidos", que diz
o que ainda não está no npm.

## Versões em `0.x`

- patch (`0.1.x`): correções.
- minor (`0.x.0`): componentes novos ou mudança incompatível, descrita no changelog.
