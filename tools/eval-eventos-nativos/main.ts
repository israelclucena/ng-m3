// Página usada só por tools/eval-eventos-nativos.mjs — não faz parte da demo.
//
// Usa os componentes como um consumidor usaria: binding de template de
// verdade, sem chamar handler nem assinar output à mão. Cada emissão recebida
// vai para `window.emissoes`.
import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { bootstrapApplication } from '@angular/platform-browser';
import { RouterOutlet, provideRouter } from '@angular/router';
import {
  CheckboxComponent,
  ChipComponent,
  GlobalSearchComponent,
  RadioComponent,
  RadioGroupComponent,
  SearchComponent,
  SelectComponent,
  SliderComponent,
  SwitchComponent,
  TabsComponent,
} from 'ng-m3';
/* eslint-disable @nx/enforce-module-boundaries -- a demo é um app, sem ponto de entrada; aqui o alvo são as páginas reais dela */
import { ExemploTabelaComponent } from '../../apps/demo/src/app/exemplo-tabela/exemplo-tabela';
import { FormularioEtapasExemploComponent } from '../../apps/demo/src/app/formulario-etapas-exemplo/formulario-etapas-exemplo';
/* eslint-enable @nx/enforce-module-boundaries */

interface Emissao {
  readonly origem: string;
  readonly tipo: string;
  readonly valor: unknown;
}

const emissoes: Emissao[] = [];
(window as unknown as { emissoes: Emissao[] }).emissoes = emissoes;

@Component({
  selector: 'app-eventos',
  standalone: true,
  imports: [
    CheckboxComponent,
    ChipComponent,
    FormField,
    GlobalSearchComponent,
    RadioComponent,
    RadioGroupComponent,
    SearchComponent,
    SelectComponent,
    SliderComponent,
    SwitchComponent,
    TabsComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  styles: `section { padding: 12px; max-width: 480px; }`,
  template: `
    <section id="avulsos">
      <iu-checkbox id="checkbox" label="Checkbox" (change)="reg('checkbox', $event)" />
      <iu-switch id="switch" label="Switch" (change)="reg('switch', $event)" />
      <iu-radio id="radio-a" name="r" value="a" label="A" (change)="reg('radio', $event)" />
      <iu-radio id="radio-b" name="r" value="b" label="B" (change)="reg('radio', $event)" />
      <iu-slider id="slider" ariaLabel="Slider" [step]="1"
        (change)="reg('slider', $event)" (input)="reg('slider-input', $event)" />
      <iu-slider id="faixa" ariaLabel="Faixa" [range]="true" [valueStart]="20" [valueEnd]="80" [step]="1"
        (change)="reg('faixa', $event)" (input)="reg('faixa-input', $event)" />
      <iu-tabs id="tabs" (change)="reg('tabs', $event)">
        <md-primary-tab>Um</md-primary-tab>
        <md-primary-tab>Dois</md-primary-tab>
        <md-primary-tab>Três</md-primary-tab>
      </iu-tabs>
      <iu-select id="select" label="Select" (change)="reg('select', $event)" (input)="reg('select-input', $event)">
        <md-select-option value="x"><div slot="headline">X</div></md-select-option>
        <md-select-option value="y"><div slot="headline">Y</div></md-select-option>
      </iu-select>
      <iu-chip id="chip" variant="filter" label="Filtro" (selectedChange)="reg('chip', $event)" />
      <iu-chip id="chip-duplo" variant="filter" label="Duas vias" [(selected)]="chipSelecionado" />
      <output id="chip-duplo-valor">{{ chipSelecionado() }}</output>
      <iu-search id="search" [results]="resultados" (select)="reg('search', $event)" />
      <iu-global-search id="global-search" (select)="reg('global-search', $event)" />
    </section>

    <section id="formulario">
      <iu-checkbox id="f-checkbox" label="Checkbox" [formField]="f.checkbox" />
      <iu-switch id="f-switch" label="Switch" [formField]="f.switch" />
      <iu-slider id="f-slider" ariaLabel="Slider" [step]="1" [formField]="f.slider" />
      <iu-radio-group ariaLabel="Radio" [formField]="f.radio">
        <iu-radio id="f-radio-a" value="a" label="A" />
        <iu-radio id="f-radio-b" value="b" label="B" (change)="reg('f-radio', $event)" />
      </iu-radio-group>
      <iu-select id="f-select" label="Select" [formField]="f.select">
        <md-select-option value="x"><div slot="headline">X</div></md-select-option>
        <md-select-option value="y"><div slot="headline">Y</div></md-select-option>
      </iu-select>
      <output id="f-valor">{{ json() }}</output>
    </section>
  `,
})
class EventosComponent {
  protected readonly chipSelecionado = signal(false);
  protected readonly resultados = [{ id: '1', label: 'Lisboa' }];
  private readonly model = signal({ checkbox: false, switch: false, slider: 50, radio: '', select: '' });
  protected readonly f = form(this.model);

  protected json(): string {
    return JSON.stringify(this.model());
  }

  protected reg(origem: string, valor: unknown): void {
    const evento = valor instanceof Event;
    emissoes.push({
      origem,
      tipo: evento ? 'Event' : typeof valor,
      valor: evento ? (valor.target as { value?: unknown } | null)?.value ?? null : valor,
    });
  }
}

@Component({ selector: 'app-root', standalone: true, imports: [RouterOutlet], template: `<router-outlet />` })
class RaizComponent {}

bootstrapApplication(RaizComponent, {
  providers: [
    provideRouter([
      { path: '', component: EventosComponent },
      { path: 'exemplo-tabela', component: ExemploTabelaComponent },
      { path: 'exemplo-formulario-etapas', component: FormularioEtapasExemploComponent },
    ]),
  ],
}).catch((err) => console.error(err));
