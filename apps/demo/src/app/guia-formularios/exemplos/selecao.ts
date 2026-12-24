import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from '@angular/core';
import { FormField, disabled, form, required } from '@angular/forms/signals';
import { SelectComponent } from 'ng-m3';

@Component({
  selector: 'app-selecao',
  imports: [FormField, SelectComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA], // por causa do md-select-option
  template: `
    <iu-select label="País" [formField]="f.pais">
      <md-select-option value="br"><div slot="headline">Brasil</div></md-select-option>
      <md-select-option value="pt"><div slot="headline">Portugal</div></md-select-option>
    </iu-select>
  `,
})
export class SelecaoComponent {
  readonly bloqueado = signal(false);
  readonly f = form(signal({ pais: '' }), (path) => {
    required(path.pais, { message: 'Escolha um país' });
    disabled(path.pais, () => this.bloqueado());
  });
}
