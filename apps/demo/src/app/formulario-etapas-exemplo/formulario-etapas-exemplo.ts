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
} from '@angular/forms/signals';
import {
  ButtonComponent,
  InputComponent,
  RadioComponent,
  SelectComponent,
  StepperComponent,
  ThemeService,
  type StepChangeEvent,
  type StepperStep,
} from 'ng-m3';
import { FORMULARIO_ETAPAS_EXEMPLO_CODIGO } from './formulario-etapas-exemplo-codigo.generated';

/**
 * Modelo do formulário — fonte única que o `form()` oficial (Angular 22
 * Signal Forms) observa, igual ao exemplo de cadastro. `estado` entra no
 * mesmo schema mesmo sem `[formField]` (iu-select não implementa o
 * contrato `FormValueControl`): escrevemos nele via
 * `f.estado().value.set(...)` a partir do `(change)` do componente.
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

const ETAPA_ROTULOS = ['Dados pessoais', 'Endereço', 'Revisão'] as const;
const TOTAL_ETAPAS = ETAPA_ROTULOS.length;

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
  protected readonly totalEtapas = TOTAL_ETAPAS;

  protected readonly etapaAtual = signal(0);
  protected readonly tentouAvancar = signal(false);
  protected readonly etapaAnuncio = signal(`Etapa 1 de ${TOTAL_ETAPAS}: ${ETAPA_ROTULOS[0]}`);

  protected readonly enviando = signal(false);
  protected readonly erroEnvio = signal(false);
  protected readonly sucesso = signal(false);
  protected readonly simularResultado = signal<ResultadoSimulado>('sucesso');

  @ViewChild('nomeInput') private readonly nomeInputRef?: InputComponent;
  @ViewChild('emailInput') private readonly emailInputRef?: InputComponent;
  @ViewChild('cidadeInput') private readonly cidadeInputRef?: InputComponent;
  @ViewChild('estadoSelect', { read: ElementRef })
  private readonly estadoSelectRef?: ElementRef<HTMLElement>;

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

    required(path.nome, { message: 'Nome é obrigatório.' });
    minLength(path.nome, 2, { message: 'Mínimo 2 caracteres.' });

    required(path.email, { message: 'Email é obrigatório.' });
    email(path.email, { message: 'Email inválido.' });

    required(path.cidade, { message: 'Cidade é obrigatória.' });

    required(path.estado, { message: 'Selecione um estado.' });
  });

  protected readonly etapasVisiveis = computed<StepperStep[]>(() => [
    { label: ETAPA_ROTULOS[0], hasError: this.etapaTemErro(0) },
    { label: ETAPA_ROTULOS[1], hasError: this.etapaTemErro(1) },
    { label: ETAPA_ROTULOS[2] },
  ]);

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

  onEstadoChange(e: Event): void {
    const value = (e.target as HTMLElement & { value?: string }).value ?? '';
    this.f.estado().value.set(value);
    this.f.estado().markAsTouched();
  }

  atualizarSimulacao(valor: string | Event): void {
    if (typeof valor !== 'string') return;
    this.simularResultado.set(valor as ResultadoSimulado);
  }

  /**
   * Único handler de submit do formulário inteiro — o botão visível em
   * cada etapa muda ("Avançar" nas 2 primeiras, "Enviar" na revisão), mas
   * os dois são `type="submit"` (nunca os dois ao mesmo tempo), então o
   * Enter no teclado dentro de qualquer campo cai sempre aqui e se comporta
   * como o botão realmente visível naquela etapa.
   */
  aoSubmeter(event: Event): void {
    event.preventDefault();
    if (this.etapaAtual() < this.totalEtapas - 1) {
      this.avancar();
      return;
    }
    void this.enviar();
  }

  private avancar(): void {
    this.tentouAvancar.set(true);
    if (this.validarEtapaAtual()) {
      this.focarPrimeiroInvalidoDaEtapa();
      return;
    }
    this.tentouAvancar.set(false);
    this.etapaAtual.update((e) => e + 1);
    this.anunciarEtapa();
  }

  voltar(): void {
    if (this.etapaAtual() === 0 || this.enviando()) return;
    this.etapaAtual.update((e) => e - 1);
    this.anunciarEtapa();
  }

  /** `iu-stepper` em `mode="linear"` só deixa clicar em etapas concluídas/atual — nunca avança por aqui. */
  irParaEtapa(evento: StepChangeEvent): void {
    if (evento.currentIndex >= this.etapaAtual() || this.enviando()) return;
    this.etapaAtual.set(evento.currentIndex);
    this.anunciarEtapa();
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
    this.tentouAvancar.set(false);
    this.erroEnvio.set(false);
    this.simularResultado.set('sucesso');
    this.anunciarEtapa();
  }

  protected showError(field: FieldTree<unknown>): boolean {
    const state = field();
    return (state.touched() || this.tentouAvancar()) && state.invalid();
  }

  protected firstError(field: FieldTree<unknown>): string {
    return field().errors()[0]?.message ?? '';
  }

  private camposDaEtapa(etapa: number): FieldTree<unknown>[] {
    if (etapa === 0) return [this.f.nome, this.f.email];
    if (etapa === 1) return [this.f.cidade, this.f.estado];
    return [];
  }

  private etapaTemErro(etapa: number): boolean {
    return this.camposDaEtapa(etapa).some((campo) => {
      const estado = campo();
      return estado.touched() && estado.invalid();
    });
  }

  private validarEtapaAtual(): boolean {
    let invalido = false;
    for (const campo of this.camposDaEtapa(this.etapaAtual())) {
      campo().markAsTouched();
      if (campo().invalid()) invalido = true;
    }
    return invalido;
  }

  /** Teste do fluxo só por teclado: move o foco pro 1º campo inválido da etapa atual, na ordem visual. */
  private focarPrimeiroInvalidoDaEtapa(): void {
    const etapa = this.etapaAtual();
    if (etapa === 0) {
      if (this.f.nome().invalid()) {
        this.nomeInputRef?.focus();
        return;
      }
      if (this.f.email().invalid()) {
        this.emailInputRef?.focus();
        return;
      }
    } else if (etapa === 1) {
      if (this.f.cidade().invalid()) {
        this.cidadeInputRef?.focus();
        return;
      }
      if (this.f.estado().invalid()) {
        this.focarHost(this.estadoSelectRef, 'md-outlined-select');
      }
    }
  }

  private focarHost(ref: ElementRef<HTMLElement> | undefined, seletor: string): void {
    ref?.nativeElement
      .querySelector<HTMLElement & { focus(): void }>(seletor)
      ?.focus();
  }

  private anunciarEtapa(): void {
    const rotulo = ETAPA_ROTULOS[this.etapaAtual()];
    this.etapaAnuncio.set(`Etapa ${this.etapaAtual() + 1} de ${this.totalEtapas}: ${rotulo}`);
  }
}
