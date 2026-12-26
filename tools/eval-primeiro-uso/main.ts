// Página usada só por tools/eval-primeiro-uso.mjs — não faz parte da demo.
//
// A demo inteira, com as rotas dela, mais /casos e /dados-depois: componentes
// ligados como um consumidor ligaria, sem chamar handler à mão.
import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import {
  ButtonComponent,
  ChipSetComponent,
  DatePickerComponent,
  DialogComponent,
  EnergyCertificateCheckerComponent,
  FormBuilderComponent,
  InputComponent,
  MenuComponent,
  PaginatorComponent,
  RadioComponent,
  RadioGroupComponent,
  SearchComponent,
  SelectComponent,
  SliderComponent,
  TabsComponent,
  type ChipSetItem,
  type FormField as CampoDoFormulario,
  type SearchResult,
} from 'ng-m3';
/* eslint-disable @nx/enforce-module-boundaries -- a demo é um app, sem ponto de entrada; aqui o alvo são as páginas reais dela */
import { App } from '../../apps/demo/src/app/app';
import { appRoutes } from '../../apps/demo/src/app/app.routes';
/* eslint-enable @nx/enforce-module-boundaries */

@Component({
  selector: 'app-casos',
  imports: [
    ButtonComponent,
    DatePickerComponent,
    DialogComponent,
    FormField,
    InputComponent,
    MenuComponent,
    ReactiveFormsModule,
    SelectComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  styles: `section { padding: 12px; max-width: 480px; }`,
  template: `
    <h1>Casos</h1>
    <section>
      <iu-select id="sf" label="Signal Forms" [formField]="f.pais">
        <md-select-option value="pt"><div slot="headline">Portugal</div></md-select-option>
        <md-select-option value="br"><div slot="headline">Brasil</div></md-select-option>
      </iu-select>
      <output id="sf-valor">{{ f.pais().value() }}</output>
      <button type="button" id="sf-reset" (click)="f().reset({ pais: '' })">Limpar</button>

      <iu-select id="rf" variant="filled" label="Reactive Forms" [formControl]="controle">
        <md-select-option value="pt"><div slot="headline">Portugal</div></md-select-option>
        <md-select-option value="br"><div slot="headline">Brasil</div></md-select-option>
      </iu-select>
      <button type="button" id="rf-reset" (click)="controle.reset()">Limpar</button>
    </section>

    <section>
      <button type="button" id="abrir-alerta" (click)="alerta.set(true)">Alerta</button>
      <iu-dialog id="alerta" type="alert" icon="warning" headline="Descartar?" supportingText="Não dá para desfazer."
        [open]="alerta()" (closed)="alerta.set(false)">
        <div slot="actions"><iu-button label="Voltar" (clicked)="alerta.set(false)" /></div>
      </iu-dialog>
      <button type="button" id="abrir-simples" (click)="simples.set(true)">Simples</button>
      <iu-dialog id="simples" headline="Aviso" supportingText="Pode fechar." [open]="simples()"
        (closed)="simples.set(false)" />
    </section>

    <section style="position: relative">
      <iu-button id="ancora" label="Ações" ariaHasPopup="menu" [ariaExpanded]="menu()" (clicked)="menu.set(!menu())" />
      <iu-menu anchor="ancora" [open]="menu()" (closed)="menu.set(false)">
        <md-menu-item><div slot="headline">Editar</div></md-menu-item>
      </iu-menu>
    </section>

    <section>
      <iu-input id="senha" type="password" label="Senha" />
      <iu-input id="senha-pt" type="password" label="Senha" showPasswordLabel="Mostrar senha" hidePasswordLabel="Ocultar senha" />
    </section>

    <section>
      <form (submit)="$event.preventDefault(); envios.set(envios() + 1)">
        <iu-date-picker id="data" label="Entrada" [minDate]="minimo" (dateChange)="escolhida.set(iso($event))" />
        <iu-date-picker id="periodo" mode="range" label="Período" (rangeChange)="periodo.set(iso($event.start) + ' ' + iso($event.end))" />
      </form>
      <iu-date-picker id="inicial" label="Com valor inicial" [initialDate]="inicial()" />
      <button type="button" id="mudar-inicial" (click)="inicial.set(novaInicial)">Mudar</button>
      <iu-date-picker id="recriada" label="Data recriada" [initialDate]="dataRecriada" />
      <button type="button" id="atualizar" (click)="atualizacoes.set(atualizacoes() + 1)">{{ atualizacoes() }}</button>
      <p id="fora">Texto fora do calendário</p>
      <output id="envios">{{ envios() }}</output>
      <output id="escolhida">{{ escolhida() }}</output>
      <output id="intervalo">{{ periodo() }}</output>
    </section>
  `,
})
class CasosComponent {
  protected readonly f = form(signal({ pais: '' }));
  protected readonly controle = new FormControl('');
  protected readonly alerta = signal(false);
  protected readonly simples = signal(false);
  protected readonly menu = signal(false);
  protected readonly envios = signal(0);
  protected readonly escolhida = signal('');
  protected readonly periodo = signal('');
  protected readonly inicial = signal<Date | null>(new Date(2026, 2, 5));
  protected readonly atualizacoes = signal(0);

  /** Um objeto novo, com outra hora, a cada atualização da página. */
  protected get dataRecriada(): Date {
    return new Date(2026, 2, 5, 0, 0, this.atualizacoes());
  }

  protected readonly novaInicial = new Date(2026, 9, 20);
  protected readonly minimo = new Date(2026, 4, 10);

  constructor() {
    (window as unknown as { controle: FormControl }).controle = this.controle;
  }

  protected iso(d: Date | null): string {
    return d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '-';
  }
}

interface Opcao {
  readonly id: string;
  readonly nome: string;
}
const PAISES: readonly Opcao[] = [
  { id: 'br', nome: 'Brasil' },
  { id: 'pt', nome: 'Portugal' },
];

const CIDADES = {
  pt: [{ id: 'lx', nome: 'Lisboa' }, { id: 'po', nome: 'Porto' }],
  br: [{ id: 'sp', nome: 'São Paulo' }, { id: 'rj', nome: 'Rio de Janeiro' }],
};
const CAMPO_NOME: CampoDoFormulario = {
  key: 'nome', type: 'text', label: 'Nome', defaultValue: 'Ana', validation: { required: true },
};

/** O valor chega primeiro; as opções, só no clique em "Carregar", como de um servidor. */
@Component({
  selector: 'app-dados-depois',
  imports: [
    ChipSetComponent,
    EnergyCertificateCheckerComponent,
    FormBuilderComponent,
    FormField,
    PaginatorComponent,
    RadioComponent,
    RadioGroupComponent,
    ReactiveFormsModule,
    SearchComponent,
    SelectComponent,
    SliderComponent,
    TabsComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  styles: `section { padding: 12px; max-width: 480px; }`,
  template: `
    <h1>Dados depois do valor</h1>
    <button type="button" id="carregar" (click)="carregar()">Carregar</button>
    <button type="button" id="recarregar" (click)="recarregar()">Recarregar</button>
    <button type="button" id="trocar" (click)="f.pais().value.set('br')">Trocar o valor</button>
    <section>
      <iu-select id="d-sf" label="País" [formField]="f.pais" (change)="mudancas.push('select')">
        @for (p of paises(); track p) {
          <md-select-option [value]="p.id"><div slot="headline">{{ p.nome }}</div></md-select-option>
        }
      </iu-select>
      <iu-select id="d-rf" variant="filled" label="País" [formControl]="controle">
        @for (p of paises(); track p) {
          <md-select-option [value]="p.id"><div slot="headline">{{ p.nome }}</div></md-select-option>
        }
      </iu-select>
      <iu-select id="c-sf" label="Cidade" [formField]="f.cidade" (change)="mudancas.push('cidade')">
        @for (c of cidades(); track c.id) {
          <md-select-option [value]="c.id"><div slot="headline">{{ c.nome }}</div></md-select-option>
        }
      </iu-select>
      <iu-select id="c-rf" variant="filled" label="Cidade" [formControl]="cidade" (change)="mudancas.push('cidade')">
        @for (c of cidades(); track c.id) {
          <md-select-option [value]="c.id"><div slot="headline">{{ c.nome }}</div></md-select-option>
        }
      </iu-select>
      <button type="button" id="junto" (click)="listar('br'); limparCidade()">Trocar a lista e limpar</button>
      <button type="button" id="so-lista" (click)="listar('pt')">Trocar a lista</button>
      <button type="button" id="so-limpar" (click)="limparCidade()">Limpar</button>
      <iu-radio-group id="d-radio" ariaLabel="País" [formField]="f.radio">
        @for (p of paises(); track p) { <iu-radio [value]="p.id" [label]="p.nome" /> }
      </iu-radio-group>
      <iu-tabs id="d-abas" [activeTabIndex]="2" (change)="mudancas.push('abas:' + $event)">
        @for (a of abas(); track a) { <md-primary-tab>{{ a }}</md-primary-tab> }
      </iu-tabs>
      <iu-chip-set id="d-chips" ariaLabel="Filtros" [items]="chips()" />
      <iu-slider id="d-slider" ariaLabel="Preço" [value]="150" [max]="maximo()" [step]="1" />
      <iu-paginator id="d-paginas" [length]="100" [pageSize]="12" [pageSizeOptions]="tamanhos()" />
      <iu-search id="d-busca" [results]="achados()" (search)="buscas.push($event)" />
    </section>
    <section>
      <iu-form-builder id="fb" [fields]="campos()" submitLabel="Enviar" (submitted)="enviado.set($event)" />
      <button type="button" id="alternar" (click)="alternarNome()">Tirar ou devolver o nome</button>
      <output id="fb-enviado">{{ json(enviado()) }}</output>
    </section>
    <iu-energy-certificate-checker id="energia" />
  `,
})
class DadosDepoisComponent {
  protected readonly paises = signal<readonly Opcao[]>([]);
  protected readonly abas = signal<readonly string[]>([]);
  protected readonly chips = signal<ChipSetItem[]>([]);
  protected readonly maximo = signal(100);
  protected readonly tamanhos = signal<number[]>([6, 9]);
  protected readonly achados = signal<SearchResult[]>([]);
  protected readonly campos = signal<CampoDoFormulario[]>([]);
  protected readonly enviado = signal<unknown>(null);
  protected readonly f = form(signal({ pais: 'pt', radio: 'pt', cidade: 'lx' }));
  protected readonly controle = new FormControl('pt');
  protected readonly cidades = signal<readonly Opcao[]>(CIDADES.pt);
  protected readonly cidade = new FormControl('lx');
  protected readonly mudancas: string[] = [];
  protected readonly buscas: string[] = [];

  constructor() {
    Object.assign(window, { mudancas: this.mudancas, modelo: () => [this.f.pais().value(), this.controle.value], cidades: () => [this.f.cidade().value(), this.cidade.value] });
  }

  protected json(v: unknown): string {
    return JSON.stringify(v);
  }

  protected listar(pais: 'pt' | 'br'): void {
    this.cidades.set(CIDADES[pais]);
  }

  protected limparCidade(): void {
    this.f.cidade().value.set('');
    this.cidade.setValue('');
  }

  /** O campo "nome" sai da lista ou volta. */
  protected alternarNome(): void {
    const campos = this.campos();
    this.campos.set(campos.some((c) => c.key === 'nome') ? campos.filter((c) => c.key !== 'nome') : [CAMPO_NOME, ...campos]);
  }

  protected carregar(): void {
    this.paises.set(PAISES);
    this.abas.set(['Um', 'Dois', 'Três']);
    this.chips.set([{ variant: 'filter', label: 'Vegano', selected: true }]);
    this.maximo.set(200);
    this.tamanhos.set([6, 12, 24]);
    this.campos.set([
      CAMPO_NOME,
      { key: 'cidade', type: 'select', label: 'Cidade', defaultValue: 'lx',
        options: [{ value: 'po', label: 'Porto' }, { value: 'lx', label: 'Lisboa' }] },
    ]);
  }

  /** Mesmos dados, objetos novos: os elementos são recriados. */
  protected recarregar(): void {
    this.paises.set(PAISES.map((p) => ({ ...p })));
    this.abas.update((a) => [...a, 'Quatro']);
  }
}

bootstrapApplication(App, {
  providers: [provideRouter([{ path: 'casos', component: CasosComponent }, { path: 'dados-depois', component: DadosDepoisComponent }, ...appRoutes])],
}).catch((err) => console.error(err));
