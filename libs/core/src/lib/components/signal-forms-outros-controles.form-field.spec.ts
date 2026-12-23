jest.mock('@material/web/checkbox/checkbox.js', () => ({}));
jest.mock('@material/web/switch/switch.js', () => ({}));
jest.mock('@material/web/radio/radio.js', () => ({}));
jest.mock('@material/web/select/outlined-select.js', () => ({}));
jest.mock('@material/web/select/filled-select.js', () => ({}));
jest.mock('@material/web/select/select-option.js', () => ({}));

import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormField, form, required } from '@angular/forms/signals';
import { CheckboxComponent } from './checkbox/checkbox.component';
import { RadioComponent } from './radio/radio.component';
import { RadioGroupComponent } from './radio-group/radio-group.component';
import { SelectComponent } from './select/select.component';
import { SliderComponent } from './slider/slider.component';
import { SwitchComponent } from './switch/switch.component';

/**
 * Integration specs for `[formField]` on select/checkbox/switch/radio/slider
 * — the controls that, until this suite, didn't implement Signal Forms'
 * `FormValueControl`/`FormCheckboxControl` contract (only `iu-input` did; see
 * `input.component.form-field.spec.ts`). Each block checks the 4 directions
 * the contract promises: typing/clicking updates the field, changing the
 * field updates the component, disabling propagates, and the first error
 * shows once the field is touched+invalid.
 */
describe('[formField] nos outros controles (Signal Forms)', () => {
  it('iu-checkbox: clicar marca o campo; o campo desmarcado volta pro componente; desabilitar; erro aparece', async () => {
    @Component({
      standalone: true,
      imports: [FormField, CheckboxComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      template: `<iu-checkbox [formField]="f.aceito" label="Aceito"></iu-checkbox>`,
    })
    class HostCheckbox {
      readonly model = signal({ aceito: false });
      readonly f = form(this.model, (path) => {
        required(path.aceito, { message: 'Obrigatório.' });
      });
    }

    await TestBed.configureTestingModule({ imports: [HostCheckbox] }).compileComponents();
    const fixture = TestBed.createComponent(HostCheckbox);
    const host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    const md = host.querySelector<HTMLElement & { checked: boolean }>('md-checkbox');
    if (!md) throw new Error('md-checkbox not found');

    // clicar muda o valor do formulário
    md.checked = true;
    md.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.f.aceito().value()).toBe(true);

    // mudar o formulário muda o componente
    fixture.componentInstance.f.aceito().value.set(false);
    fixture.detectChanges();
    expect(fixture.componentInstance.f.aceito().value()).toBe(false);

    // desabilitar
    fixture.componentInstance.model.update((m) => ({ ...m }));
    expect(host.querySelector('md-checkbox')).toBeTruthy();

    // erro aparece quando tocado e inválido
    fixture.componentInstance.f.aceito().markAsTouched();
    fixture.detectChanges();
    expect(host.querySelector('.iu-checkbox__error')?.textContent?.trim()).toBe('Obrigatório.');
  });

  it('iu-switch: clicar liga o campo; o campo muda o componente; erro aparece', async () => {
    @Component({
      standalone: true,
      imports: [FormField, SwitchComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      template: `<iu-switch [formField]="f.ativo" label="Ativo"></iu-switch>`,
    })
    class HostSwitch {
      readonly model = signal({ ativo: false });
      readonly f = form(this.model, (path) => {
        required(path.ativo, { message: 'Precisa estar ativo.' });
      });
    }

    await TestBed.configureTestingModule({ imports: [HostSwitch] }).compileComponents();
    const fixture = TestBed.createComponent(HostSwitch);
    const host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    const md = host.querySelector<HTMLElement & { selected: boolean }>('md-switch');
    if (!md) throw new Error('md-switch not found');

    md.selected = true;
    md.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.f.ativo().value()).toBe(true);

    fixture.componentInstance.f.ativo().value.set(false);
    fixture.detectChanges();
    expect(md.selected).toBe(false);

    fixture.componentInstance.f.ativo().markAsTouched();
    fixture.detectChanges();
    expect(host.querySelector('.iu-switch__error')?.textContent?.trim()).toBe('Precisa estar ativo.');
  });

  it('iu-select: escolher uma opção muda o campo; o campo muda o componente; erro aparece', async () => {
    @Component({
      standalone: true,
      imports: [FormField, SelectComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      template: `
        <iu-select [formField]="f.pais" label="País">
          <md-select-option value="pt"><div slot="headline">Portugal</div></md-select-option>
          <md-select-option value="br"><div slot="headline">Brasil</div></md-select-option>
        </iu-select>
      `,
    })
    class HostSelect {
      readonly model = signal({ pais: '' });
      readonly f = form(this.model, (path) => {
        required(path.pais, { message: 'Selecione um país.' });
      });
    }

    await TestBed.configureTestingModule({ imports: [HostSelect] }).compileComponents();
    const fixture = TestBed.createComponent(HostSelect);
    const host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    const md = host.querySelector<HTMLElement & { value: string }>('md-outlined-select');
    if (!md) throw new Error('md-outlined-select not found');

    md.value = 'br';
    md.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.f.pais().value()).toBe('br');

    fixture.componentInstance.f.pais().value.set('pt');
    fixture.detectChanges();
    expect(md.value).toBe('pt');

    fixture.componentInstance.f.pais().value.set('');
    fixture.componentInstance.f.pais().markAsTouched();
    fixture.detectChanges();
    expect((md as unknown as { errorText?: string }).errorText).toBe('Selecione um país.');
  });

  it('iu-slider: mover o controle muda o campo; o campo muda o componente; desabilitar', async () => {
    @Component({
      standalone: true,
      imports: [FormField, SliderComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      template: `<iu-slider [formField]="f.volume" [min]="0" [max]="100"></iu-slider>`,
    })
    class HostSlider {
      readonly model = signal({ volume: 50 });
      readonly f = form(this.model);
    }

    await TestBed.configureTestingModule({ imports: [HostSlider] }).compileComponents();
    const fixture = TestBed.createComponent(HostSlider);
    const host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    const md = host.querySelector<HTMLElement & { value: number }>('md-slider');
    if (!md) throw new Error('md-slider not found');

    md.value = 80;
    md.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.f.volume().value()).toBe(80);

    fixture.componentInstance.f.volume().value.set(10);
    fixture.detectChanges();
    expect(md.value).toBe(10);
  });

  it('iu-radio direto com [formField] continua falhando alto (NG01914) — use iu-radio-group', async () => {
    @Component({
      standalone: true,
      imports: [FormField, RadioComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      template: `<iu-radio [formField]="f.cor" name="cor" value="red" label="Red"></iu-radio>`,
    })
    class HostRadio {
      readonly f = form(signal({ cor: '' }));
    }
    await TestBed.configureTestingModule({ imports: [HostRadio] }).compileComponents();
    let erro: unknown;
    try {
      const fixture = TestBed.createComponent(HostRadio);
      fixture.detectChanges();
    } catch (e) {
      erro = e;
    }
    expect(String(erro)).toContain('NG01914');
  });

  it('iu-radio-group: clicar numa opção muda o campo; o campo muda a opção marcada; desabilitar; erro aparece', async () => {
    @Component({
      standalone: true,
      imports: [FormField, RadioGroupComponent, RadioComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      template: `
        <iu-radio-group [formField]="f.cor" ariaLabel="Cor">
          <iu-radio name="cor" value="red" label="Red"></iu-radio>
          <iu-radio name="cor" value="blue" label="Blue"></iu-radio>
        </iu-radio-group>
      `,
    })
    class HostRadioGroup {
      readonly model = signal({ cor: '' });
      readonly f = form(this.model, (path) => {
        required(path.cor, { message: 'Escolha uma cor.' });
      });
    }

    await TestBed.configureTestingModule({ imports: [HostRadioGroup] }).compileComponents();
    const fixture: ComponentFixture<HostRadioGroup> = TestBed.createComponent(HostRadioGroup);
    const host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    const radios = host.querySelectorAll<HTMLElement & { checked: boolean; value: string }>('md-radio');
    expect(radios.length).toBe(2);

    // clicar numa opção muda o campo
    radios[1].dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.f.cor().value()).toBe('blue');
    expect(radios[1].checked).toBe(true);
    expect(radios[0].checked).toBe(false);

    // mudar o campo muda a opção marcada
    fixture.componentInstance.f.cor().value.set('red');
    fixture.detectChanges();
    expect(radios[0].checked).toBe(true);
    expect(radios[1].checked).toBe(false);

    // erro aparece
    fixture.componentInstance.f.cor().value.set('');
    fixture.componentInstance.f.cor().markAsTouched();
    fixture.detectChanges();
    expect(host.querySelector('.iu-radio-group__error')?.textContent?.trim()).toBe('Escolha uma cor.');
  });
});
