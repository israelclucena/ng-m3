// O md-radio real escreve `ariaChecked` em ElementInternals, que o jsdom não suporta.
jest.mock('@material/web/radio/radio.js', () => ({}));

import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CheckboxComponent } from './checkbox/checkbox.component';
import { GlobalSearchComponent } from './global-search/global-search.component';
import { RadioComponent } from './radio/radio.component';
import { SearchComponent } from './search/search.component';
import { SelectComponent } from './select/select.component';
import { SliderComponent } from './slider/slider.component';
import { SwitchComponent } from './switch/switch.component';
import { TabsComponent } from './tabs/tabs.component';

/**
 * Um output com nome de evento nativo (`change`, `input`, `select`) divide o
 * nome com o evento que o elemento interno dispara. Se esse evento borbulhar
 * até o host, `(change)="..."` recebe o valor e depois um `Event`. Só um
 * binding de template mostra isso: `output.subscribe()` não vê o evento do DOM.
 */
@Component({
  standalone: true,
  imports: [
    CheckboxComponent,
    GlobalSearchComponent,
    RadioComponent,
    SearchComponent,
    SelectComponent,
    SliderComponent,
    SwitchComponent,
    TabsComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <iu-checkbox (change)="recebido.push($event)" />
    <iu-switch (change)="recebido.push($event)" />
    <iu-radio value="a" (change)="recebido.push($event)" />
    <iu-slider (change)="recebido.push($event)" (input)="recebido.push($event)" />
    <iu-tabs (change)="recebido.push($event)"><input class="projetado" /></iu-tabs>
    <iu-select (change)="recebido.push($event)" (input)="recebido.push($event)" />
    <iu-search (select)="recebido.push($event)" />
    <iu-global-search (select)="recebido.push($event)" />
  `,
})
class HostComponent {
  readonly recebido: unknown[] = [];
}

describe('outputs com nome de evento nativo', () => {
  function montar() {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const disparar = (seletor: string, tipo: string): unknown[] => {
      const { recebido } = fixture.componentInstance;
      recebido.length = 0;
      const el = fixture.nativeElement.querySelector(seletor) as HTMLElement;
      el.dispatchEvent(new Event(tipo, { bubbles: true, composed: true }));
      return [...recebido];
    };
    return { fixture, disparar };
  }

  it.each([
    ['md-checkbox', 'change', 'boolean'],
    ['md-switch', 'change', 'boolean'],
    ['md-radio', 'change', 'string'],
    ['md-slider', 'change', 'number'],
    ['md-slider', 'input', 'number'],
    ['md-tabs', 'change', 'number'],
  ])('%s: `%s` chega uma vez, como %s', (seletor, tipo, esperado) => {
    const recebido = montar().disparar(seletor, tipo);
    expect(recebido.map((v) => typeof v)).toEqual([esperado]);
  });

  it.each(['change', 'input'])('md-outlined-select: `%s` chega uma vez, como Event', (tipo) => {
    const recebido = montar().disparar('md-outlined-select', tipo);
    expect(recebido).toHaveLength(1);
    expect(recebido[0]).toBeInstanceOf(Event);
  });

  it.each(['iu-search input', 'iu-global-search input'])('%s: selecionar texto não emite select', (seletor) => {
    expect(montar().disparar(seletor, 'select')).toEqual([]);
  });

  it('iu-tabs não trata o change de um campo projetado como troca de aba', () => {
    const { fixture } = montar();
    const emitido = jest.fn();
    const tabs = fixture.debugElement.children.find((d) => d.name === 'iu-tabs')?.componentInstance as TabsComponent;
    tabs.change.subscribe(emitido);
    fixture.nativeElement.querySelector('.projetado').dispatchEvent(new Event('change', { bubbles: true }));
    expect(emitido).not.toHaveBeenCalled();
  });
});
