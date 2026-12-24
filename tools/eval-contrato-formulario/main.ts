// Página usada só por tools/eval-contrato-formulario.mjs — não faz parte da demo.
//
// Os seis controles de formulário ligados como um consumidor ligaria: só
// `[formField]`, sem repassar erro nem marcar o campo como tocado à mão.
import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from '@angular/core';
import { FormField, form, minLength, required, validate } from '@angular/forms/signals';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  ButtonComponent,
  CheckboxComponent,
  IconButtonComponent,
  InputComponent,
  RadioComponent,
  RadioGroupComponent,
  SelectComponent,
  SliderComponent,
  SwitchComponent,
} from 'ng-m3';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    ButtonComponent,
    CheckboxComponent,
    FormField,
    IconButtonComponent,
    InputComponent,
    RadioComponent,
    RadioGroupComponent,
    SelectComponent,
    SliderComponent,
    SwitchComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  styles: `section { padding: 12px; max-width: 480px; } section > * { margin-bottom: 12px; }`,
  template: `
    <main>
      <h1>Contrato de formulário</h1>
      <section id="ligados">
        <iu-input id="input" label="Nome" hint="Como no documento" [formField]="f.input"
          (blurred)="saidas.set(saidas() + 1)" />
        <iu-select id="select" label="País" [formField]="f.select">
          <md-select-option value="pt"><div slot="headline">Portugal</div></md-select-option>
          <md-select-option value="br"><div slot="headline">Brasil</div></md-select-option>
        </iu-select>
        <iu-checkbox id="checkbox" label="Aceito" [formField]="f.checkbox" />
        <iu-switch id="switch" label="Avisos" [formField]="f.switch" />
        <iu-slider id="slider" ariaLabel="Volume" [step]="1" [formField]="f.slider" />
        <iu-radio-group id="radio" ariaLabel="Cor" [formField]="f.radio">
          <iu-radio value="a" label="Azul" />
          <iu-radio value="v" label="Verde" />
        </iu-radio-group>
        <button type="button" id="enviar" (click)="enviar()">Enviar</button>
        <output id="saidas">{{ saidas() }}</output>
      </section>

      <section id="avulsos">
        <iu-input id="manual" label="Manual" errorMessage="Mensagem passada à mão" />
        <iu-input id="manual-ligado" label="Manual ligado" errorMessage="A minha mensagem" [formField]="g.manual" />
        <iu-input id="error-text" label="Texto de erro" errorText="Erro por errorText" />
        <iu-input id="hint" label="Dica" hint="Dica pelo nome antigo" />
        <iu-input id="supporting" label="Apoio" supportingText="Dica pelo nome novo" />
        <iu-input id="input-aria" ariaLabel="Nome acessível do campo" />
        <iu-input id="filled" variant="filled" label="Preenchido" [formField]="g.filled" />
        <iu-input id="sem-mensagem" label="Sem mensagem" [formField]="g.semMensagem" />
        <iu-select id="select-aria" ariaLabel="Nome acessível da lista">
          <md-select-option value="x"><div slot="headline">X</div></md-select-option>
        </iu-select>
        <iu-select id="select-variante" [variant]="variante()" label="Variante" [formField]="g.select">
          <md-select-option value="x"><div slot="headline">X</div></md-select-option>
        </iu-select>
        <iu-slider id="faixa" ariaLabel="Faixa" [range]="true" [valueStart]="20" [valueEnd]="80" [step]="1"
          [touched]="true" [invalid]="true" [errors]="[{ kind: 'faixa', message: 'Faixa larga demais' }]" />
        <button type="button" id="trocar-variante" (click)="variante.set('filled')">Trocar variante</button>
        <button type="button" id="tocar" (click)="g().markAsTouched()">Tocar</button>
      </section>

      <!-- Sem [formField]: o envio não depende dele. -->
      <section id="envio">
        <form id="completo" (submit)="enviou($event)" novalidate>
          <iu-icon-button icon="delete" ariaLabel="Limpar" (clicked)="reg('limpar')" />
          <iu-input id="e-texto" label="Texto" (entered)="reg('entered')" />
          <iu-input id="e-filled" variant="filled" label="Outro texto" />
          <iu-input id="e-senha" type="password" label="Senha" />
          <iu-input id="e-area" [type]="$any('textarea')" label="Texto longo" />
          <iu-checkbox id="e-checkbox" label="Caixa" />
          <iu-switch id="e-switch" label="Interruptor" />
          <iu-radio id="e-radio" name="e" value="a" label="Opção" />
          <iu-select id="e-select" label="Lista">
            <md-select-option value="x"><div slot="headline">X</div></md-select-option>
          </iu-select>
          <iu-button id="e-enviar" type="submit" label="Mandar" [disabled]="travado()" [loading]="carregando()"
            (clicked)="reg('clicked')" />
        </form>
        <button type="button" id="travar" (click)="travado.set(!travado())">Travar</button>
        <button type="button" id="carregar" (click)="carregando.set(!carregando())">Carregar</button>
        <form id="nativo" (submit)="enviou($event)" novalidate>
          <iu-input id="e-nativo" label="Com botão nativo" />
          <button type="submit">Ir</button>
        </form>
        <form id="um-campo" (submit)="enviou($event)" novalidate>
          <iu-input id="e-um" label="Campo único" />
        </form>
        <form id="dois-campos" (submit)="enviou($event)" novalidate>
          <iu-input id="e-dois" label="Primeiro de dois" />
          <iu-input label="Segundo de dois" />
        </form>
        <output id="envios">{{ registro().join(' ') }}</output>
      </section>
    </main>
  `,
})
class ContratoComponent {
  protected readonly saidas = signal(0);
  protected readonly variante = signal<'outlined' | 'filled'>('outlined');

  private readonly model = signal({
    input: '', select: '', checkbox: false, switch: false, slider: 0, radio: '',
  });
  protected readonly f = form(this.model, (p) => {
    required(p.input, { message: 'Informe o nome' });
    minLength(p.input, 3, { message: 'Mínimo de 3 letras' });
    required(p.select, { message: 'Escolha o país' });
    validate(p.checkbox, ({ value }) => (value() ? null : { kind: 'aceite', message: 'Aceite para continuar' }));
    validate(p.switch, ({ value }) => (value() ? null : { kind: 'avisos', message: 'Ligue os avisos' }));
    validate(p.slider, ({ value }) => (value() > 0 ? null : { kind: 'volume', message: 'Aumente o volume' }));
    required(p.radio, { message: 'Escolha a cor' });
  });

  protected readonly g = form(signal({ manual: '', filled: '', semMensagem: '', select: '' }), (p) => {
    required(p.manual, { message: 'Mensagem da validação' });
    required(p.filled, { message: 'Preencha o campo' });
    required(p.semMensagem);
    required(p.select, { message: 'Escolha uma opção' });
  });

  protected readonly travado = signal(false);
  protected readonly carregando = signal(false);
  protected readonly registro = signal<string[]>([]);

  protected reg(evento: string): void {
    this.registro.update((r) => [...r, evento]);
  }

  protected enviou(evento: Event): void {
    evento.preventDefault();
    this.reg(`submit:${(evento.target as HTMLFormElement).id}`);
  }

  protected enviar(): void {
    this.f().markAsTouched();
    this.f().errorSummary()[0]?.fieldTree().focusBoundControl();
  }
}

bootstrapApplication(ContratoComponent).catch((err) => console.error(err));
