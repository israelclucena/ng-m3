import {
  Component,
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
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
 * Signal Forms) observa. Os 4 campos usam `[formField]`: `iu-input`,
 * `iu-select` e `iu-checkbox` implementam `FormValueControl`/
 * `FormCheckboxControl` (value/checked como `model()`), então `disabled`/
 * `touched`/`invalid`/`errors` ficam em sincronia com o campo automaticamente
 * — sem handler manual de `markAsTouched()` nem `[errorText]`/`[disabled]` à
 * mão.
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

  protected readonly interessesSelecionados = signal<string[]>([]);
  protected readonly chipItems = computed<ChipSetItem[]>(() =>
    INTERESSE_LABELS.map((label) => ({
      variant: 'filter' as const,
      label,
      selected: this.interessesSelecionados().includes(label),
    })),
  );

  /** Único model — o `form()` oficial observa este signal diretamente. */
  private readonly model = signal<CadastroExemploModel>({
    nome: '',
    email: '',
    perfil: '',
    aceitoTermos: false,
  });

  protected readonly f = form(this.model, (path) => {
    disabled(path.nome, () => this.enviando());
    disabled(path.email, () => this.enviando());
    disabled(path.perfil, () => this.enviando());
    disabled(path.aceitoTermos, () => this.enviando());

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

  onInteresseChange(e: ChipSetSelectedEvent): void {
    const label = e.item.label;
    this.interessesSelecionados.update((atual) =>
      e.selected ? [...atual, label] : atual.filter((v) => v !== label),
    );
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.f().markAsTouched();

    if (this.f().invalid()) {
      // Só pelo teclado: o foco vai pro 1º campo inválido, na ordem da tela.
      this.f().errorSummary()[0]?.fieldTree().focusBoundControl();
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
  }
}
