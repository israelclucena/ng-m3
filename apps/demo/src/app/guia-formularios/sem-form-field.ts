import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { InputComponent } from 'ng-m3';

/** Errado de propósito: falta `FormField` em `imports` e o schema cala o compilador. */
@Component({
  selector: 'app-sem-form-field',
  imports: [InputComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <iu-input label="Digite aqui" [fullWidth]="true" [formField]="f.nome" />
    <p>Valor no formulário: <code data-estado="valor">{{ valor() }}</code></p>
  `,
  styles: `p { margin: 12px 0 0; }`,
})
export class SemFormFieldComponent {
  readonly f = form(signal({ nome: '' }));

  protected valor(): string {
    return JSON.stringify(this.f.nome().value());
  }
}
