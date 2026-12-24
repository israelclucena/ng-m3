import { Component, signal } from '@angular/core';
import { FormField, disabled, form, required } from '@angular/forms/signals';
import { RadioComponent, RadioGroupComponent } from 'ng-m3';

@Component({
  selector: 'app-opcao',
  imports: [FormField, RadioComponent, RadioGroupComponent],
  template: `
    <p id="entrega">Como quer receber?</p>
    <iu-radio-group ariaLabelledby="entrega" [formField]="f.entrega">
      <iu-radio value="casa" label="Em casa" />
      <iu-radio value="loja" label="Retirar na loja" />
    </iu-radio-group>
  `,
})
export class OpcaoComponent {
  readonly bloqueado = signal(false);
  readonly f = form(signal({ entrega: '' }), (path) => {
    required(path.entrega, { message: 'Escolha a forma de entrega' });
    disabled(path.entrega, () => this.bloqueado());
  });
}
