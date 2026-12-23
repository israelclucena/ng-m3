# Changelog — `ng-m3`

Publicadas no npm: `0.1.0` e `0.1.1`. O que está acima delas só existe no
repositório.

## Não lançado

### ⚠️ Instalação

- **packaging:** o `npm install` recusa o pacote fora do Angular 22
  (`peerDependencies` `>=22.0.0 <23.0.0`). Antes aceitava do 17 em diante e o
  build de quem usa quebrava, porque o pacote depende de API que só existe no
  22. O `rxjs` 7 passa a constar como peer.

### ⚠️ Obsoletos (continuam funcionando)

- **input:** `errorMessage` → `errorText` e `hint` → `supportingText`, os nomes
  que o select já usava. Se os dois forem passados, vale o novo.

### 🐛 Fixes

- **input:** com `[formField]`, a mensagem de erro aparece sozinha quando o
  campo é tocado e está inválido. Faltavam `touched`, `invalid`, `errors` e
  `touch`; era preciso ligar `(blurred)` e `[errorMessage]` à mão. Quem passa a
  própria mensagem continua vendo a dela; passar texto vazio não esconde mais o
  erro de um campo tocado e inválido.
- **checkbox/switch/slider/radio-group:** a mensagem de erro chega ao leitor de
  tela junto com o controle (descrição e estado inválido). Antes ficava solta ao
  lado. No **select** faltava só o estado inválido.
- **checkbox/switch:** o `label` passa a ser o nome acessível do controle; sem
  `ariaLabel`, o leitor de tela não anunciava nome nenhum.
- **slider:** sair do controle marca o campo como tocado, como nos outros; antes
  só mudar o valor marcava.
- **input/select:** erro de validação sem mensagem também pinta o campo e o
  marca como inválido.
- **checkbox/switch/radio/slider/tabs/select:** `(change)` (e `(input)` no
  slider e no select) dispara uma vez por interação, sempre com o tipo
  declarado. O evento nativo do elemento interno borbulhava até o host e
  chegava como segunda emissão — um `Event` cru logo depois do valor.
  Consequência: um `change` desses controles não chega mais a listeners em
  elementos ancestrais (ex.: `<form (change)>`); use o output do componente.
- **search/global-search:** selecionar o texto digitado no campo não dispara
  mais `(select)` com um `Event` nativo; o output só emite ao escolher um
  resultado.
- **chip:** `<iu-chip variant="filter">` fora de um conjunto emite
  `selectedChange` por clique e teclado — antes nunca emitia, e
  `[(selected)]` não acompanhava.
- **input:** `<iu-input [formField]>` (Signal Forms) não escrevia o valor
  digitado no `FieldTree` quando o host esquecia de importar a diretiva
  `FormField` de `@angular/forms/signals` — com `CUSTOM_ELEMENTS_SCHEMA` no
  `InputComponent`, o Angular engolia o binding desconhecido em silêncio em
  vez de falhar, deixando o formulário sempre "vazio" para quem submetia.
  Corrigido importando `FormField` nos exemplos `cadastro-exemplo` e
  `formulario-etapas-exemplo`.

### 🚀 Features

- **select/checkbox/switch/slider/radio-group:** ganham `focus()`, então
  `focusBoundControl()` do Signal Forms leva ao campo inválido em qualquer um
  dos seis controles. No grupo de rádio o foco vai à opção marcada ou à primeira
  habilitada.
- **input/select:** `ariaLabel`, para campo sem `label` visível.
- **select/checkbox/switch/slider:** implementam o contrato do Signal Forms
  (`FormValueControl`/`FormCheckboxControl`): `value`/`checked` como
  `model()`, mais `disabled`, `touched`, `invalid`, `errors` e `touch()`.
  `[formField]` passa a funcionar neles sem ligação manual. `min`/`max` do
  `iu-slider` também aceitam `undefined`, porque o `FormField` escreve ali as
  restrições do schema.
- **radio-group:** novo `iu-radio-group`, que reúne opções `iu-radio` sob um
  único valor e implementa o contrato no nível do grupo.
- **button/chip/input:** entry points secundários `ng-m3/button`,
  `ng-m3/chip` e `ng-m3/input` — quem importa só o botão registra apenas os
  elementos `@material/web` do botão (6), não os 41 que o entry point
  principal `ng-m3` registra para a biblioteca inteira. `ButtonComponent`,
  `ChipComponent`/`ChipSetComponent` e `InputComponent` moram só nesses
  entry points (fonte única); `ng-m3` reexporta de lá, sem duplicar o
  componente, para quem já importa pelo ponto de entrada principal.

## 0.2.0 — preparada em 2026-12-21, ainda não publicada no npm

### 🚀 Features

- **input:** `InputComponent` ganha `focus()` — move o foco programaticamente
  para o campo real (delega para o `md-outlined-text-field`/
  `md-filled-text-field` interno). Satisfaz o contrato `FormUiControl` do
  Signal Forms, usado por exemplo para levar o foco ao 1º campo inválido no
  submit de um formulário.

### 🐛 Fixes

- **chip:** `iu-chip-set` (`IuChipSetComponent`) passa a agrupar os chips
  como o `md-chip-set` do Material Web espera — os `md-*-chip` nativos
  passam a renderizar como filhos diretos do `md-chip-set`, sem o wrapper
  `<iu-chip>` no meio. Antes disso, as setas `←`/`→` não navegavam entre os
  chips e cada um virava um stop de `Tab` independente, sem grupo
  acessível funcional.
- **chip:** a seleção de filter chip por clique e teclado (`Enter`/`Espaço`)
  agora dispara `selectedChange` de verdade. O componente escutava um
  evento `selected` que o `md-filter-chip` nunca emite — o estado interno
  alternava, mas quem usa `iu-chip-set` não era notificado.
- **empty-state:** o botão de ação do `EmptyStateComponent` troca os tokens
  `primary`/`on-primary` por `surface-container-highest`/`on-surface`. O
  `ThemeService` reescreve `--md-sys-color-primary` por tema mas não
  `--md-sys-color-on-primary`, o que derrubava o contraste abaixo de AA no
  tema escuro.

### 📝 Docs

- **tema:** guia de tema no README (claro/escuro, cor da marca, preferência
  do sistema) explicando `ThemeService.setMode`/`setPalette`.

## 0.1.1 — 2026-12-19

### Fixed

- **packaging:** the package is now built with the publishable Angular
  Package Format (flat `fesm2022` bundles and `types/`). `0.1.0` shipped
  unflattened `esm2022` output with extensionless imports: it worked with
  the Angular application builder, but strict ESM consumers (Node, Vitest)
  could not resolve it. No API changes.

## 0.1.0 — 2026-12-17

Primeira versão publicada no npm. As tags `v1.0.0` e `v1.0.1` do repositório são
anteriores e nunca viraram pacote. Em `0.x`, a API pode mudar entre versões; o
README separa o que é estável do que é experimental.

### 🐛 Fixes

- **core:** `@angular/forms` e `@angular/router` são `peerDependencies`. O
  pacote principal usa os dois; sem a declaração, o build de quem não os tinha
  no projeto falhava com `Could not resolve "@angular/forms"`.

### 🚀 Features

- **map:** `PropertyMapComponent` fica no ponto de entrada `ng-m3/map`. Quem não
  importa o mapa não carrega o `leaflet`, que é peer dependency opcional.
