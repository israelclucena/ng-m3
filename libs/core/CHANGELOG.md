# Changelog — `ng-m3`

Publicadas no npm: `0.1.0` e `0.1.1`. O que está acima delas só existe no
repositório.

## 0.2.0 — ainda não publicada no npm

### ⚠️ Instalação

- **packaging:** o `npm install` recusa o pacote fora do Angular 22
  (`peerDependencies` `>=22.0.0 <23.0.0`). Antes aceitava do 17 em diante e o
  build de quem usa quebrava, porque o pacote depende de API que só existe no
  22. O `rxjs` 7 passa a constar como peer.

### ⚠️ Removido

- **core:** `Core` (`<lib-core>`) sai da API pública. Era o componente de exemplo
  do gerador de projeto: só mostrava "Core works!".

### ⚠️ Obsoletos (continuam funcionando)

- **input:** `errorMessage` → `errorText` e `hint` → `supportingText`, os nomes
  que o select já usava. Se os dois forem passados, vale o novo.

### ⚠️ Muda sem você mexer no código

- **data-table:** abaixo de 600px cada linha vira um cartão, com um seletor de
  ordenação no lugar do cabeçalho. Antes a tabela rolava para o lado.
- **data-table:** o rótulo da coluna ordenável agora é um `<button>` dentro do
  `<th>`; quem estiliza ou testa `.iu-data-table__header-content` como `<span>`
  precisa ajustar o seletor. Clicar em qualquer ponto do `<th>` continua
  ordenando.

`DataTableComponent`, `DataTableColumn`, `SortState`, `SortDirection` e
`PageEvent` continuam em `ng-m3`; o arquivo mudou para `ng-m3/data-table`, que
também os exporta.

- **theme:** o `ThemeService` passa a escrever `on-primary`, `on-secondary` e
  `on-tertiary` no `<html>`, por cima dos que estiverem na sua folha de estilo.
- **theme:** no tema escuro, o `ThemeService` clareia `primary`, `secondary` e
  `tertiary` só o necessário para chegarem a 4,5:1 como texto nas superfícies
  escuras do Material 3. Botão de texto, link, chave, rádio e slider ficam mais
  claros; o botão principal (`iu-button`) guarda a cor exata da marca. Quem troca
  `--md-sys-color-primary` só num trecho da página precisa também pôr
  `--iu-brand-primary` e `--iu-on-brand-primary` como `initial` ali.
- **input:** o botão que mostra a senha passa a se chamar "Show password" e "Hide
  password", em inglês como os outros textos padrão. Para trocar, use
  `showPasswordLabel` e `hidePasswordLabel`.
- **dialog:** `type="alert"` não fecha mais com Esc nem com clique fora, como a
  documentação já dizia. Se o seu não tem botão, inclua um em `slot="actions"`.
- **date-picker:** ao abrir, o foco vai para o calendário; os dias são
  `role="gridcell"` com `aria-selected`, e os bloqueados usam `aria-disabled` em
  vez de `disabled`. Quem busca por `button` ou `aria-pressed` nos testes precisa
  ajustar.
- **input:** quem já enviava o formulário por `(entered)` passa a enviar duas
  vezes: tire essa ligação ou chame `preventDefault()` no evento.
- **icon-button:** dentro de um formulário, não envia mais ao ser clicado; para
  enviar, use o novo `type="submit"`.
- **stepper:** o indicador horizontal mostra o rótulo de cada passo; antes só a
  bolinha aparecia. Abaixo de 600px os passos ficam na vertical.
- **stepper:** os passos são botões numa lista, com `aria-current="step"` no
  atual. Antes eram `role="tab"`; quem busca por `tab`/`tablist` ou por
  `aria-selected` nos testes precisa ajustar.
- **stepper:** `activeStep` agora aceita `[(activeStep)]` e o componente troca de
  passo sozinho. Quem liga `(stepChange)` e atualiza o valor não muda nada; quem
  usava o evento para barrar a troca passa a declarar `fields` ou `invalid` no
  passo.
- **stepper:** clicar no passo atual não emite mais `(stepChange)`; e, ao trocar
  de passo, o foco vai para o conteúdo projetado, que agora aparece também na
  horizontal.
- **stepper:** no modo livre, um passo pulado não aparece como concluído.

`StepperComponent`, `StepperStep`, `StepperOrientation`, `StepperMode` e
`StepChangeEvent` continuam em `ng-m3`; o arquivo mudou para `ng-m3/stepper`,
que também os exporta.

### 🐛 Fixes

- **select:** limpar o formulário limpa também a tela, com Signal Forms e com
  Reactive Forms. Antes a opção antiga continuava visível e escolhê-la de novo
  não emitia nada.
- **select:** `variant="filled"` mostra as opções; a lista abria vazia.
- **select, tabs, slider, form-builder:** o valor que chega antes dos dados (opções
  carregadas do servidor, por exemplo) aparece quando eles chegam. Antes o select
  ficava vazio, as abas sem nenhuma ativa e o slider preso no limite antigo.
- **paginator, calculadoras:** a lista mostra a opção que está valendo; mostrava a
  primeira.
- **form-builder:** enviar emite `(submitted)`; antes a página recarregava.
- **search:** não diz mais "No results found" antes de procurar.
- **date-picker:** clicar fora fecha, e `initialDate` passa a funcionar.
- **dialog:** o `icon` aparece.
- **date-picker:** o teclado funciona como a documentação dizia: setas, Home/End,
  PageUp/PageDown (com Shift, o ano), Enter e Esc. O dia de `minDate` pode ser
  escolhido mesmo quando a data traz hora.
- **button, icon-button:** `ariaHasPopup` e `ariaExpanded`, para o botão que abre
  menu ou diálogo dizer isso ao leitor de tela.
- **formulários:** os botões internos dos componentes têm `type="button"` e não
  enviam mais o formulário em volta.
- **switch:** o valor trocado pelo código (um reset do formulário, por exemplo)
  chega ao leitor de tela mesmo depois de a pessoa ter usado a chave. Antes ele
  continuava anunciando o valor antigo e o clique seguinte não fazia nada.
- **rating-display:** o leitor de tela lê a nota ("4.5 de 5 estrelas") em vez do nome de
  cada ícone de estrela.
- **data-table:** a ordenação funciona pelo teclado e é anunciada
  (`aria-sort`). Antes só o clique do mouse ordenava.
- **data-table:** os botões de página e o de limpar o filtro têm nome acessível
  e não enviam mais o formulário em volta.
- **data-table:** quando `data` encolhe, aparece a última página que existe, não
  uma página vazia.
- **stepper:** todo passo liberado é alcançável pelo teclado; antes só o atual
  recebia foco.
- **theme:** o `ThemeService` aplica também a cor do texto sobre a cor da marca
  (`on-primary`, `on-secondary` e `on-tertiary`): preto ou branco, com 4,5:1 ou
  mais, nos dois temas. Antes o rótulo do botão principal ficava quase ilegível
  no tema escuro.
- **input/checkbox/radio:** Enter envia o formulário em volta, como nos controles
  nativos: aciona o primeiro botão de envio (inclusive `iu-button
  type="submit"`), respeita botão desabilitado ou carregando e não envia durante
  a composição de texto. No switch, Enter continua ligando e desligando; no
  select, abrindo a lista.
- **input:** o botão de mostrar a senha não envia mais o formulário.
- **button:** com `type="submit"`, `loading` ou `softDisabled`, Enter e Espaço no
  botão não enviam mais o formulário. O clique do mouse já não enviava.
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
- **contraste:** o texto dos componentes passa de 4,5:1 com os tokens base do
  Material 3, no claro e no escuro, em todas as histórias do Storybook. O que
  muda na tela:
  - texto secundário (contador, data, dica, passo do checkout, dia da semana)
    usa `on-surface-variant` no lugar de `outline`, que é tom de borda;
  - item concluído, cancelado, pausado ou indisponível deixa de ficar
    transparente por inteiro: o texto usa `on-surface-variant` e só a imagem ou
    o ícone fica esmaecido;
  - selo de estado (contas, visitas, carteira, renovação, atrasos) usa um par
    fixo de fundo claro e texto escuro da mesma cor, no lugar da cor sobre ela
    mesma a 13%;
  - o laranja de aviso sobre fundo claro vai de `#E65100` para `#C54600`, e o
    verde dos botões, de `#388E3C` para `#358639`;
  - o texto de exemplo dos campos nativos usa `on-surface-variant`; antes ficava
    no cinza do navegador, que não muda com o tema;
  - o select desabilitado deixa de aplicar os 38% de opacidade duas vezes.
- **theme/expressive:** ajuste de tom nas paletas em que branco sobre a cor não
  chegava a 4,5:1: `sunset` primary `#E65100` → `#C54600`, `forest` secondary
  `#558B2F` → `#50832C`, `citrus` primary `#F4511E` → `#DB3C0B` e tertiary
  `#43A047` → `#38863C`, `bloom` tertiary `#0288D1` → `#027CBF`.
- **notification-preferences/auth-register:** `urgencyColor()` e
  `strengthColor()` devolvem expressões CSS ligadas ao tema (`var()`,
  `color-mix()`), não mais só hex.
- **input/select/checkbox/switch/slider/radio:** desabilitado, o componente
  expõe `aria-disabled` no host, que cobre também o rótulo.
- **lease-agreement:** o texto dos termos, que rola, recebe foco pelo teclado.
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

### 🚀 Features

- **data-table:** seleção de linhas (`selectable`, `trackBy`, `[(selected)]`)
  com "todas desta página" e estado parcial; `loading`; `[(pageIndex)]` e
  `[(sortState)]`; `cellTemplate`, `rowActions` e `rowClass`; `caption`; e
  `labels` para traduzir os textos.
- **data-table:** ponto de entrada `ng-m3/data-table`, que registra só o
  `md-checkbox`.
- **stepper:** validação por passo com `fields` (Signal Forms) ou `invalid` (sem
  formulário): no modo linear, o passo inválido não avança, avisa por
  `(refused)`, é anunciado e leva o foco ao primeiro campo inválido. Também
  novos: `[(activeStep)]`, `disabled`, `goTo()`, `reset()`, anúncio da troca de
  passo e `labels` para traduzir os textos.
- **stepper:** ponto de entrada `ng-m3/stepper`, que registra só os elementos do
  botão.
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
- **input:** `InputComponent` ganha `focus()` — move o foco programaticamente
  para o campo real (delega para o `md-outlined-text-field`/
  `md-filled-text-field` interno). Satisfaz o contrato `FormUiControl` do
  Signal Forms, usado por exemplo para levar o foco ao 1º campo inválido no
  submit de um formulário.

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
