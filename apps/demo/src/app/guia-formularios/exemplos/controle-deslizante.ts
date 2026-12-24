import { Component, signal } from '@angular/core';
import { FormField, disabled, form, max, min, validate } from '@angular/forms/signals';
import { SliderComponent } from 'ng-m3';

@Component({
  selector: 'app-controle-deslizante',
  imports: [FormField, SliderComponent],
  template: `
    <p>Horas por semana: {{ f.horas().value() }}</p>
    <iu-slider ariaLabel="Horas por semana" [step]="1" [formField]="f.horas" />
  `,
})
export class ControleDeslizanteComponent {
  readonly bloqueado = signal(false);
  readonly f = form(signal({ horas: 0 }), (path) => {
    min(path.horas, 0); // min e max viram os limites do controle
    max(path.horas, 40);
    validate(path.horas, ({ value }) =>
      value() < 4 ? { kind: 'poucas-horas', message: 'Reserve pelo menos 4 horas' } : undefined,
    );
    disabled(path.horas, () => this.bloqueado());
  });
}
