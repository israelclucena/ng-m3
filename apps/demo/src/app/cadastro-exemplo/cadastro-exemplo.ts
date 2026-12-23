import {
  Component,
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  FieldTree,
  FormField,
  disabled,
  email,
  form,
  minLength,
  required,
  validate,
} from '@angular/forms/signals';
import {
  ButtonComponent,
  CheckboxComponent,
  ChipSetComponent,
  InputComponent,
  SelectComponent,
  ThemeService,
  type ChipSetItem,
  type ChipSetSelectedEvent,
} from 'ng-m3';
import { CADASTRO_EXEMPLO_CODIGO } from './cadastro-exemplo-codigo.generated';

/**
 * Modelo do formulário — fonte única que o `form()` oficial (Angular 22
 * Signal Forms) observa. `perfil` e `aceitoTermos` entram no mesmo schema
 * mesmo sem `[formField]` (iu-select/iu-checkbox não implementam o
 * contrato `FormValueControl`/`FormCheckboxControl` — só `iu-input` tem
 * `value` como `model()`): escrevemos neles via `f.<campo>().value.set(...)`
 * a partir do `(change)` de cada componente, o que mantém `f().valid()` e
 * as mensagens de erro consistentes pros 4 campos, com ou sem `[formField]`.
 */
export interface CadastroExemploModel {
  nome: string;
  email: string;
  perfil: string;
  aceitoTermos: boolean;
}

const PERFIL_OPCOES = [
  { value: 'frontend', label: 'Frontend' },
  { value: 'backend', label: 'Backend' },
  { value: 'fullstack', label: 'Fullstack' },
  { value: 'design', label: 'Design' },
] as const;

const INTERESSE_LABELS = [
  'Acessibilidade',
  'Performance',
  'Design System',
  'Testes automatizados',
] as const;

@Component({
  selector: 'app-cadastro-exemplo',
  standalone: true,
  imports: [
    RouterLink,
    ButtonComponent,
    CheckboxComponent,
    ChipSetComponent,
    FormField,
    InputComponent,
    SelectComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './cadastro-exemplo.html',
  styleUrl: './cadastro-exemplo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CadastroExemploComponent {
  private readonly theme = inject(ThemeService);

  // Único valor possível de `@switch`/`@case` abaixo — garante que o
  // trecho copiável (extraído por tools/gerar-codigo-cadastro-exemplo.mjs,
  // mesma função usada pela vitrine) sempre renderiza, mas reusa
  // literalmente a mecânica de fonte única das outras páginas.
  protected readonly paginaId = 'formulario';

  protected readonly perfilOpcoes = PERFIL_OPCOES;
  protected readonly isDark = this.theme.isDark;
  protected readonly codigo = CADASTRO_EXEMPLO_CODIGO;
  protected readonly copiado = signal(false);
  protected readonly copiarAnuncio = signal('');

  protected readonly enviando = signal(false);
  protected readonly sucesso = signal(false);
  protected readonly tentouEnviar = signal(false);

  protected readonly interessesSelecionados = signal<string[]>([]);
  protected readonly chipItems = computed<ChipSetItem[]>(() =>
    INTERESSE_LABELS.map((label) => ({
      variant: 'filter' as const,
      label,
      selected: this.interessesSelecionados().includes(label),
    })),
  );

  @ViewChild('nomeInput') private readonly nomeInputRef?: InputComponent;
  @ViewChild('emailInput') private readonly emailInputRef?: InputComponent;
  @ViewChild('perfilSelect', { read: ElementRef })
  private readonly perfilSelectRef?: ElementRef<HTMLElement>;
  @ViewChild('termosCheckbox', { read: ElementRef })
  private readonly termosCheckboxRef?: ElementRef<HTMLElement>;

  /** Único model — o `form()` oficial observa este signal diretamente. */
  private readonly model = signal<CadastroExemploModel>({
    nome: '',
    email: '',
    perfil: '',
    aceitoTermos: false,
  });

  protected readonly f = form(this.model, (path) => {
    // `[disabled]` só se auto-liga por `[formField]` (contrato
    // FormUiControl de iu-input) — perfil/aceitoTermos ficam com
    // `[disabled]="enviando()"` direto no template.
    disabled(path.nome, () => this.enviando());
    disabled(path.email, () => this.enviando());

    required(path.nome, { message: 'Nome é obrigatório.' });
    minLength(path.nome, 2, { message: 'Mínimo 2 caracteres.' });

    required(path.email, { message: 'Email é obrigatório.' });
    email(path.email, { message: 'Email inválido.' });

    required(path.perfil, { message: 'Selecione um perfil.' });

    validate(path.aceitoTermos, ({ value }) =>
      value()
        ? null
        : { kind: 'required', message: 'Você precisa aceitar os termos para continuar.' },
    );
  });

  toggleTheme(): void {
    this.theme.setMode(this.isDark() ? 'light' : 'dark');
  }

  async copiarCodigo(): Promise<void> {
    await navigator.clipboard.writeText(this.codigo.code);
    this.copiado.set(true);
    this.copiarAnuncio.set('Código do exemplo de cadastro copiado.');
    setTimeout(() => {
      this.copiado.set(false);
      this.copiarAnuncio.set('');
    }, 2000);
  }

  onPerfilChange(e: Event): void {
    const value = (e.target as HTMLElement & { value?: string }).value ?? '';
    this.f.perfil().value.set(value);
    this.f.perfil().markAsTouched();
  }

  onAceitoChange(checked: boolean): void {
    this.f.aceitoTermos().value.set(checked);
    this.f.aceitoTermos().markAsTouched();
  }

  onInteresseChange(e: ChipSetSelectedEvent): void {
    const label = e.item.label;
    this.interessesSelecionados.update((atual) =>
      e.selected ? [...atual, label] : atual.filter((v) => v !== label),
    );
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.tentouEnviar.set(true);
    this.f().markAsTouched();

    if (this.f().invalid()) {
      this.focarPrimeiroInvalido();
      return;
    }

    this.enviando.set(true);
    // Envio simulado — sem rede, só pra mostrar o estado de carregamento.
    await new Promise<void>((resolve) => setTimeout(resolve, 600));
    this.enviando.set(false);
    this.sucesso.set(true);
  }

  reiniciar(): void {
    this.sucesso.set(false);
    this.limpar();
  }

  limpar(): void {
    this.f().reset({ nome: '', email: '', perfil: '', aceitoTermos: false });
    this.interessesSelecionados.set([]);
    this.tentouEnviar.set(false);
  }

  protected showError(field: FieldTree<unknown>): boolean {
    const state = field();
    return (state.touched() || this.tentouEnviar()) && state.invalid();
  }

  protected firstError(field: FieldTree<unknown>): string {
    return field().errors()[0]?.message ?? '';
  }

  /**
   * Teste do fluxo só por teclado: após um submit inválido, move o foco
   * pro 1º campo inválido na ordem visual do formulário.
   */
  private focarPrimeiroInvalido(): void {
    if (this.f.nome().invalid()) {
      this.nomeInputRef?.focus();
      return;
    }
    if (this.f.email().invalid()) {
      this.emailInputRef?.focus();
      return;
    }
    if (this.f.perfil().invalid()) {
      this.focarHost(this.perfilSelectRef, 'md-outlined-select');
      return;
    }
    if (this.f.aceitoTermos().invalid()) {
      this.focarHost(this.termosCheckboxRef, 'md-checkbox');
    }
  }

  private focarHost(ref: ElementRef<HTMLElement> | undefined, seletor: string): void {
    ref?.nativeElement
      .querySelector<HTMLElement & { focus(): void }>(seletor)
      ?.focus();
  }
}
