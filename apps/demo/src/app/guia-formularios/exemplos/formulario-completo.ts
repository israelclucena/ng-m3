import { Component, signal } from '@angular/core';
import { FormField, email, form, required } from '@angular/forms/signals';
import { ButtonComponent, CheckboxComponent, InputComponent } from 'ng-m3';

@Component({
  selector: 'app-formulario-completo',
  imports: [FormField, ButtonComponent, CheckboxComponent, InputComponent],
  template: `
    <form (submit)="enviar($event)" novalidate>
      <iu-input label="Nome" [fullWidth]="true" [formField]="f.nome" />
      <iu-input label="E-mail" type="email" [fullWidth]="true" [formField]="f.email" />
      <iu-checkbox label="Li e aceito os termos" [formField]="f.termos" />
      <iu-button type="submit" label="Criar conta" />
    </form>
    <p role="status">{{ aviso() }}</p>
  `,
  styles: `form { display: grid; gap: 16px; }`,
})
export class FormularioCompletoComponent {
  readonly aviso = signal('');
  readonly f = form(signal({ nome: '', email: '', termos: false }), (path) => {
    required(path.nome, { message: 'Informe seu nome' });
    required(path.email, { message: 'Informe seu e-mail' });
    email(path.email, { message: 'Use o formato nome@exemplo.com' });
    required(path.termos, { message: 'Aceite os termos para continuar' });
  });

  enviar(evento: Event) {
    evento.preventDefault();
    this.aviso.set('');
    this.f().markAsTouched(); // mostra todos os erros
    if (this.f().invalid()) {
      this.f().errorSummary()[0]?.fieldTree().focusBoundControl(); // foca o primeiro
      return;
    }
    this.aviso.set(`Conta criada para ${this.f.nome().value()}.`);
  }
}
