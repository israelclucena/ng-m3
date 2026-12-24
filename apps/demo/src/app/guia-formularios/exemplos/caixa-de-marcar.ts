import { Component, signal } from '@angular/core';
import { FormField, disabled, form, required } from '@angular/forms/signals';
import { CheckboxComponent } from 'ng-m3';

@Component({
  selector: 'app-caixa-de-marcar',
  imports: [FormField, CheckboxComponent],
  template: `<iu-checkbox label="Li e aceito os termos" [formField]="f.termos" />`,
})
export class CaixaDeMarcarComponent {
  readonly bloqueado = signal(false);
  readonly f = form(signal({ termos: false }), (path) => {
    required(path.termos, { message: 'Aceite os termos para continuar' });
    disabled(path.termos, () => this.bloqueado());
  });
}
