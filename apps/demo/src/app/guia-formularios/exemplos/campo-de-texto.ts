import { Component, signal } from '@angular/core';
import { FormField, disabled, email, form, required } from '@angular/forms/signals';
import { InputComponent } from 'ng-m3';

@Component({
  selector: 'app-campo-de-texto',
  imports: [FormField, InputComponent],
  template: `<iu-input label="E-mail" type="email" [fullWidth]="true" [formField]="f.email" />`,
})
export class CampoDeTextoComponent {
  readonly bloqueado = signal(false);
  readonly f = form(signal({ email: '' }), (path) => {
    required(path.email, { message: 'Informe seu e-mail' });
    email(path.email, { message: 'Use o formato nome@exemplo.com' });
    disabled(path.email, () => this.bloqueado());
  });
}
