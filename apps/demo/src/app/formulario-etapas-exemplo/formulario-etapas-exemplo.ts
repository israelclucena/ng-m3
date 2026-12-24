import {
  Component,
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  FormField,
  disabled,
  email,
  form,
  minLength,
  required,
} from '@angular/forms/signals';
import {
  ButtonComponent,
  InputComponent,
  RadioComponent,
  SelectComponent,
  StepperComponent,
  ThemeService,
  type StepperLabels,
  type StepperStep,
} from 'ng-m3';
import { FORMULARIO_ETAPAS_EXEMPLO_CODIGO } from './formulario-etapas-exemplo-codigo.generated';

/**
 * Modelo do formulário — fonte única que o `form()` oficial (Angular 22
 * Signal Forms) observa, igual ao exemplo de cadastro. Todos os campos
 * usam `[formField]` — `iu-input` e `iu-select` implementam
 * `FormValueControl` (value como `model()`), então disabled/touched/invalid/
 * erro ficam em sincronia com o campo automaticamente.
 */
export interface FormularioEtapasExemploModel {
  nome: string;
  email: string;
  cidade: string;
  estado: string;
}

const ESTADO_OPCOES = [
  { value: 'SP', label: 'São Paulo' },
  { value: 'RJ', label: 'Rio de Janeiro' },
  { value: 'MG', label: 'Minas Gerais' },
  { value: 'BA', label: 'Bahia' },
] as const;

const ROTULOS: Partial<StepperLabels> = {
  steps: 'Etapas do cadastro',
  completed: 'Concluída',
  error: 'Com erro',
  stepChanged: (rotulo, posicao, total) => `Etapa ${posicao} de ${total}: ${rotulo}`,
  refused: (rotulo) => `Corrija os campos de ${rotulo} para avançar`,
};

type ResultadoSimulado = 'sucesso' | 'erro';

@Component({
  selector: 'app-formulario-etapas-exemplo',
  standalone: true,
  imports: [
    RouterLink,
    ButtonComponent,
    FormField,
    InputComponent,
    RadioComponent,
    SelectComponent,
    StepperComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './formulario-etapas-exemplo.html',
  styleUrl: './formulario-etapas-exemplo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormularioEtapasExemploComponent {
  private readonly theme = inject(ThemeService);

  // Único valor possível de `@switch`/`@case` abaixo — garante que o
  // trecho copiável (extraído por tools/gerar-codigo-formulario-etapas-exemplo.mjs,
  // mesma função usada pela vitrine) sempre renderiza, mas reusa
  // literalmente a mecânica de fonte única das outras páginas.
  protected readonly paginaId = 'etapas';

  protected readonly isDark = this.theme.isDark;
  protected readonly codigo = FORMULARIO_ETAPAS_EXEMPLO_CODIGO;
  protected readonly copiado = signal(false);
  protected readonly copiarAnuncio = signal('');

  protected readonly estadoOpcoes = ESTADO_OPCOES;
  protected readonly rotulos = ROTULOS;

  protected readonly etapaAtual = signal(0);
  private readonly stepper = viewChild(StepperComponent);

  protected readonly enviando = signal(false);
  protected readonly erroEnvio = signal(false);
  protected readonly sucesso = signal(false);
  protected readonly simularResultado = signal<ResultadoSimulado>('sucesso');

  /** Único model — o `form()` oficial observa este signal diretamente, igual ao exemplo de cadastro. */
  private readonly model = signal<FormularioEtapasExemploModel>({
    nome: '',
    email: '',
    cidade: '',
    estado: '',
  });

  protected readonly f = form(this.model, (path) => {
    disabled(path.nome, () => this.enviando());
    disabled(path.email, () => this.enviando());
    disabled(path.cidade, () => this.enviando());
    disabled(path.estado, () => this.enviando());

    required(path.nome, { message: 'Nome é obrigatório.' });
    minLength(path.nome, 2, { message: 'Mínimo 2 caracteres.' });

    required(path.email, { message: 'Email é obrigatório.' });
    email(path.email, { message: 'Email inválido.' });

    required(path.cidade, { message: 'Cidade é obrigatória.' });

    required(path.estado, { message: 'Selecione um estado.' });
  });

  /** A validação de cada etapa são os próprios campos; a revisão não tem nenhum. */
  protected readonly etapas: StepperStep[] = [
    { label: 'Dados pessoais', fields: [this.f.nome, this.f.email] },
    { label: 'Endereço', fields: [this.f.cidade, this.f.estado] },
    { label: 'Revisão' },
  ];

  protected readonly estadoLabel = computed(
    () => this.estadoOpcoes.find((o) => o.value === this.f.estado().value())?.label ?? '',
  );

  toggleTheme(): void {
    this.theme.setMode(this.isDark() ? 'light' : 'dark');
  }

  async copiarCodigo(): Promise<void> {
    await navigator.clipboard.writeText(this.codigo.code);
    this.copiado.set(true);
    this.copiarAnuncio.set('Código do exemplo de formulário em etapas copiado.');
    setTimeout(() => {
      this.copiado.set(false);
      this.copiarAnuncio.set('');
    }, 2000);
  }

  atualizarSimulacao(valor: string): void {
    this.simularResultado.set(valor as ResultadoSimulado);
  }

  /**
   * Único handler de submit do formulário inteiro: o botão visível muda
   * ("Avançar" nas 2 primeiras etapas, "Enviar" na revisão), mas os dois são
   * `type="submit"` e nunca aparecem ao mesmo tempo.
   */
  aoSubmeter(event: Event): void {
    event.preventDefault();
    if (this.etapaAtual() < this.etapas.length - 1) this.stepper()?.next();
    else this.stepper()?.finish();
  }

  voltar(): void {
    this.stepper()?.back();
  }

  async enviar(): Promise<void> {
    this.enviando.set(true);
    this.erroEnvio.set(false);
    // Envio simulado — sem rede, só pra mostrar o estado de carregamento.
    await new Promise<void>((resolve) => setTimeout(resolve, 600));
    this.enviando.set(false);
    if (this.simularResultado() === 'erro') {
      this.erroEnvio.set(true);
      return;
    }
    this.sucesso.set(true);
  }

  reiniciar(): void {
    this.sucesso.set(false);
    this.limpar();
  }

  limpar(): void {
    this.f().reset({ nome: '', email: '', cidade: '', estado: '' });
    this.etapaAtual.set(0);
    this.erroEnvio.set(false);
    this.simularResultado.set('sucesso');
  }
}
