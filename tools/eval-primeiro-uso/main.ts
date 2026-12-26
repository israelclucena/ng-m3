// Página usada só por tools/eval-primeiro-uso.mjs — não faz parte da demo.
//
// A demo inteira, com as rotas dela, mais a rota /casos: componentes ligados
// como um consumidor ligaria, sem chamar handler à mão.
import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import {
  ButtonComponent,
  DatePickerComponent,
  DialogComponent,
  InputComponent,
  MenuComponent,
  SelectComponent,
} from 'ng-m3';
/* eslint-disable @nx/enforce-module-boundaries -- a demo é um app, sem ponto de entrada; aqui o alvo são as páginas reais dela */
import { App } from '../../apps/demo/src/app/app';
import { appRoutes } from '../../apps/demo/src/app/app.routes';
/* eslint-enable @nx/enforce-module-boundaries */

@Component({
  selector: 'app-casos',
  imports: [
    ButtonComponent,
    DatePickerComponent,
    DialogComponent,
    FormField,
    InputComponent,
    MenuComponent,
    ReactiveFormsModule,
    SelectComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  styles: `section { padding: 12px; max-width: 480px; }`,
  template: `
    <h1>Casos</h1>
    <section>
      <iu-select id="sf" label="Signal Forms" [formField]="f.pais">
        <md-select-option value="pt"><div slot="headline">Portugal</div></md-select-option>
        <md-select-option value="br"><div slot="headline">Brasil</div></md-select-option>
      </iu-select>
      <output id="sf-valor">{{ f.pais().value() }}</output>
      <button type="button" id="sf-reset" (click)="f().reset({ pais: '' })">Limpar</button>

      <iu-select id="rf" variant="filled" label="Reactive Forms" [formControl]="controle">
        <md-select-option value="pt"><div slot="headline">Portugal</div></md-select-option>
        <md-select-option value="br"><div slot="headline">Brasil</div></md-select-option>
      </iu-select>
      <button type="button" id="rf-reset" (click)="controle.reset()">Limpar</button>
    </section>

    <section>
      <button type="button" id="abrir-alerta" (click)="alerta.set(true)">Alerta</button>
      <iu-dialog id="alerta" type="alert" icon="warning" headline="Descartar?" supportingText="Não dá para desfazer."
        [open]="alerta()" (closed)="alerta.set(false)">
        <div slot="actions"><iu-button label="Voltar" (clicked)="alerta.set(false)" /></div>
      </iu-dialog>
      <button type="button" id="abrir-simples" (click)="simples.set(true)">Simples</button>
      <iu-dialog id="simples" headline="Aviso" supportingText="Pode fechar." [open]="simples()"
        (closed)="simples.set(false)" />
    </section>

    <section style="position: relative">
      <iu-button id="ancora" label="Ações" ariaHasPopup="menu" [ariaExpanded]="menu()" (clicked)="menu.set(!menu())" />
      <iu-menu anchor="ancora" [open]="menu()" (closed)="menu.set(false)">
        <md-menu-item><div slot="headline">Editar</div></md-menu-item>
      </iu-menu>
    </section>

    <section>
      <iu-input id="senha" type="password" label="Senha" />
      <iu-input id="senha-pt" type="password" label="Senha" showPasswordLabel="Mostrar senha" hidePasswordLabel="Ocultar senha" />
    </section>

    <section>
      <form (submit)="$event.preventDefault(); envios.set(envios() + 1)">
        <iu-date-picker id="data" label="Entrada" [minDate]="minimo" (dateChange)="escolhida.set(iso($event))" />
        <iu-date-picker id="periodo" mode="range" label="Período" (rangeChange)="periodo.set(iso($event.start) + ' ' + iso($event.end))" />
      </form>
      <output id="envios">{{ envios() }}</output>
      <output id="escolhida">{{ escolhida() }}</output>
      <output id="intervalo">{{ periodo() }}</output>
    </section>
  `,
})
class CasosComponent {
  protected readonly f = form(signal({ pais: '' }));
  protected readonly controle = new FormControl('');
  protected readonly alerta = signal(false);
  protected readonly simples = signal(false);
  protected readonly menu = signal(false);
  protected readonly envios = signal(0);
  protected readonly escolhida = signal('');
  protected readonly periodo = signal('');
  protected readonly minimo = new Date(2026, 4, 10);

  constructor() {
    (window as unknown as { controle: FormControl }).controle = this.controle;
  }

  protected iso(d: Date | null): string {
    return d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '-';
  }
}

bootstrapApplication(App, {
  providers: [provideRouter([{ path: 'casos', component: CasosComponent }, ...appRoutes])],
}).catch((err) => console.error(err));
