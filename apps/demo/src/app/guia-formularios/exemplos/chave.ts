import { Component, signal } from '@angular/core';
import { FormField, disabled, form, required } from '@angular/forms/signals';
import { SwitchComponent } from 'ng-m3';

@Component({
  selector: 'app-chave',
  imports: [FormField, SwitchComponent],
  template: `<iu-switch label="Verificação em duas etapas" [formField]="f.duasEtapas" />`,
})
export class ChaveComponent {
  readonly bloqueado = signal(false);
  readonly f = form(signal({ duasEtapas: false }), (path) => {
    required(path.duasEtapas, { message: 'Sua empresa exige as duas etapas' });
    disabled(path.duasEtapas, () => this.bloqueado());
  });
}
