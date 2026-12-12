import { Component, signal } from '@angular/core';
import { ButtonComponent, CheckboxComponent, InputComponent } from '@israelclucena/core';

@Component({
  imports: [ButtonComponent, CheckboxComponent, InputComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly nome = signal('');
  protected readonly aceitaTermos = signal(false);
  protected readonly enviado = signal(false);

  onAceitaTermosChange(checked: boolean): void {
    this.aceitaTermos.set(checked);
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.enviado.set(true);
  }
}
