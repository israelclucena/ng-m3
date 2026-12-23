import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form } from '@angular/forms/signals';
import { CheckboxComponent } from './checkbox/checkbox.component';
import { RadioComponent } from './radio/radio.component';
import { SelectComponent } from './select/select.component';
import { SliderComponent } from './slider/slider.component';
import { SwitchComponent } from './switch/switch.component';

/**
 * Checagem do card ngm3-defeito-campo-de-texto-nao-chega-no-formulario para
 * os controles de formulário além do iu-input: select, checkbox, switch,
 * radio e slider ainda não implementam o contrato `FormValueControl`/
 * `FormCheckboxControl` do Signal Forms (exigem `value`/`checked` como
 * `model()`; todos aqui usam `input()` só-leitura). Diferente do bug do
 * iu-input, a falta NÃO é silenciosa: o Angular recusa `[formField]` nesses
 * hosts com um erro em tempo de execução (NG01914), então não há risco do
 * mesmo defeito (dado digitado que nunca chega ao formulário, sem aviso).
 */
describe('[formField] nos outros controles (Signal Forms)', () => {
  async function esperaErroDeHostInvalido(hostClass: unknown): Promise<unknown> {
    await TestBed.configureTestingModule({ imports: [hostClass as never] }).compileComponents();
    let erro: unknown;
    try {
      const fixture = TestBed.createComponent(hostClass as never);
      fixture.detectChanges();
    } catch (e) {
      erro = e;
    }
    return erro;
  }

  it('iu-checkbox: [formField] falha alto (NG01914), não silencioso', async () => {
    @Component({
      standalone: true,
      imports: [FormField, CheckboxComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      template: `<iu-checkbox [formField]="f.aceito" label="Aceito"></iu-checkbox>`,
    })
    class HostCheckbox {
      readonly f = form(signal({ aceito: false }));
    }
    const erro = await esperaErroDeHostInvalido(HostCheckbox);
    expect(String(erro)).toContain('NG01914');
  });

  it('iu-switch: [formField] falha alto (NG01914), não silencioso', async () => {
    @Component({
      standalone: true,
      imports: [FormField, SwitchComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      template: `<iu-switch [formField]="f.ativo" label="Ativo"></iu-switch>`,
    })
    class HostSwitch {
      readonly f = form(signal({ ativo: false }));
    }
    const erro = await esperaErroDeHostInvalido(HostSwitch);
    expect(String(erro)).toContain('NG01914');
  });

  it('iu-radio: [formField] falha alto (NG01914), não silencioso', async () => {
    @Component({
      standalone: true,
      imports: [FormField, RadioComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      template: `<iu-radio [formField]="f.cor" name="cor" value="red" label="Red"></iu-radio>`,
    })
    class HostRadio {
      readonly f = form(signal({ cor: '' }));
    }
    const erro = await esperaErroDeHostInvalido(HostRadio);
    expect(String(erro)).toContain('NG01914');
  });

  it('iu-slider: [formField] falha alto (NG01914), não silencioso', async () => {
    @Component({
      standalone: true,
      imports: [FormField, SliderComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      template: `<iu-slider [formField]="f.volume"></iu-slider>`,
    })
    class HostSlider {
      readonly f = form(signal({ volume: 50 }));
    }
    const erro = await esperaErroDeHostInvalido(HostSlider);
    expect(String(erro)).toContain('NG01914');
  });

  it('iu-select: [formField] falha alto (NG01914), não silencioso', async () => {
    @Component({
      standalone: true,
      imports: [FormField, SelectComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      template: `<iu-select [formField]="f.pais" label="País"></iu-select>`,
    })
    class HostSelect {
      readonly f = form(signal({ pais: '' }));
    }
    const erro = await esperaErroDeHostInvalido(HostSelect);
    expect(String(erro)).toContain('NG01914');
  });
});
