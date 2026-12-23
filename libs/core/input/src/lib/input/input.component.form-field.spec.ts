import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormField, form, required } from '@angular/forms/signals';
import { InputComponent } from './input.component';

/**
 * Integration spec for `<iu-input [formField]>`: reproduces the real bug
 * where a host that
 * binds `[formField]` to `iu-input` but forgets to import Angular's
 * `FormField` directive never wires the typed value into the Signal Forms
 * field — `CUSTOM_ELEMENTS_SCHEMA` on `InputComponent` swallows the unknown
 * `formField` binding silently instead of failing to compile.
 */
@Component({
  selector: 'lib-test-host-form-field',
  standalone: true,
  imports: [FormField, InputComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `<iu-input [formField]="f.nome" label="Nome"></iu-input>`,
})
class HostComponent {
  readonly model = signal({ nome: '' });
  readonly f = form(this.model, (path) => {
    required(path.nome, { message: 'Nome é obrigatório.' });
  });
}

describe('iu-input + [formField] (Signal Forms)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('propagates text typed in the field into the bound form value', () => {
    const field = host.querySelector<HTMLElement & { value: string }>(
      'md-outlined-text-field',
    );
    if (!field) throw new Error('md-outlined-text-field not found');

    field.value = 'Ana Ferreira';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.f.nome().value()).toBe('Ana Ferreira');
  });

  it('shows the field error only after blur, without any manual binding', () => {
    const field = host.querySelector<HTMLElement & { error: boolean; errorText: string }>(
      'md-outlined-text-field',
    );
    if (!field) throw new Error('md-outlined-text-field not found');
    expect(field.error).toBe(false);
    expect(field.errorText).toBe('');

    field.dispatchEvent(new FocusEvent('blur'));
    fixture.detectChanges();

    expect(fixture.componentInstance.f.nome().touched()).toBe(true);
    expect(field.error).toBe(true);
    expect(field.errorText).toBe('Nome é obrigatório.');
  });
});
