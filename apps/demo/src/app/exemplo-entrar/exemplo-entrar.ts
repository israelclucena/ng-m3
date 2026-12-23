import {
  Component,
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA,
  Signal,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FieldTree, FormField, disabled, email, form, minLength, required } from '@angular/forms/signals';
import { ButtonComponent, CheckboxComponent, InputComponent, ThemeService } from 'ng-m3';
import { EXEMPLO_ENTRAR_CODIGO } from './exemplo-entrar-codigo.generated';

/** Credencial fixa da simulação — sem rede, sem backend real. */
const CREDENCIAL_DEMO = { email: 'demo@ng-m3.dev', senha: 'ng-m3demo123' } as const;
const MAX_TENTATIVAS = 3;

export interface LoginExemploModel {
  email: string;
  senha: string;
}

export interface RecuperacaoEmailModel {
  email: string;
}

export interface NovaSenhaModel {
  senha: string;
}

type Fase = 'login' | 'bloqueado' | 'entrou' | 'esqueci-email' | 'esqueci-nova-senha' | 'esqueci-sucesso';

@Component({
  selector: 'app-exemplo-entrar',
  standalone: true,
  imports: [RouterLink, ButtonComponent, CheckboxComponent, FormField, InputComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './exemplo-entrar.html',
  styleUrl: './exemplo-entrar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExemploEntrarComponent {
  private readonly theme = inject(ThemeService);

  // Único valor possível de `@switch`/`@case` abaixo — garante que o trecho
  // copiável (extraído por tools/gerar-codigo-exemplo-entrar.mjs, mesma
  // função usada pela vitrine) sempre renderiza, igual às outras páginas.
  protected readonly paginaId = 'entrar';

  protected readonly isDark = this.theme.isDark;
  protected readonly codigo = EXEMPLO_ENTRAR_CODIGO;
  protected readonly copiado = signal(false);
  protected readonly copiarAnuncio = signal('');

  protected readonly maxTentativas = MAX_TENTATIVAS;
  protected readonly fase = signal<Fase>('login');
  protected readonly tentativas = signal(0);
  protected readonly tentativasRestantes = computed(() => Math.max(0, MAX_TENTATIVAS - this.tentativas()));
  protected readonly erroCredencial = signal(false);
  protected readonly enviando = signal(false);
  protected readonly lembrarDeMim = signal(false);
  protected readonly tentouEnviar = signal(false);

  @ViewChild('emailInput') private readonly emailInputRef?: InputComponent;
  @ViewChild('senhaInput') private readonly senhaInputRef?: InputComponent;
  @ViewChild('recuperacaoEmailInput') private readonly recuperacaoEmailInputRef?: InputComponent;
  @ViewChild('novaSenhaInput') private readonly novaSenhaInputRef?: InputComponent;

  /** Único model do login — o `form()` oficial observa este signal diretamente. */
  private readonly model = signal<LoginExemploModel>({ email: '', senha: '' });

  protected readonly f = form(this.model, (path) => {
    disabled(path.email, () => this.enviando() || this.fase() === 'bloqueado');
    disabled(path.senha, () => this.enviando() || this.fase() === 'bloqueado');

    required(path.email, { message: 'E-mail é obrigatório.' });
    email(path.email, { message: 'E-mail inválido.' });

    required(path.senha, { message: 'Senha é obrigatória.' });
  });

  protected readonly tentouEnviarRecuperacao = signal(false);
  private readonly recuperacaoModel = signal<RecuperacaoEmailModel>({ email: '' });
  protected readonly fRecuperacao = form(this.recuperacaoModel, (path) => {
    required(path.email, { message: 'E-mail é obrigatório.' });
    email(path.email, { message: 'E-mail inválido.' });
  });

  protected readonly tentouEnviarNovaSenha = signal(false);
  protected readonly enviandoNovaSenha = signal(false);
  private readonly novaSenhaModel = signal<NovaSenhaModel>({ senha: '' });
  protected readonly fNovaSenha = form(this.novaSenhaModel, (path) => {
    disabled(path.senha, () => this.enviandoNovaSenha());
    required(path.senha, { message: 'Nova senha é obrigatória.' });
    minLength(path.senha, 6, { message: 'Mínimo 6 caracteres.' });
  });

  toggleTheme(): void {
    this.theme.setMode(this.isDark() ? 'light' : 'dark');
  }

  async copiarCodigo(): Promise<void> {
    await navigator.clipboard.writeText(this.codigo.code);
    this.copiado.set(true);
    this.copiarAnuncio.set('Código do exemplo de entrar na conta copiado.');
    setTimeout(() => {
      this.copiado.set(false);
      this.copiarAnuncio.set('');
    }, 2000);
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.tentouEnviar.set(true);
    this.f().markAsTouched();

    if (this.f().invalid()) {
      this.focarPrimeiroInvalidoDoLogin();
      return;
    }

    this.enviando.set(true);
    this.erroCredencial.set(false);
    // Verificação simulada — sem rede.
    await new Promise<void>((resolve) => setTimeout(resolve, 500));
    this.enviando.set(false);

    const v = this.model();
    if (v.email === CREDENCIAL_DEMO.email && v.senha === CREDENCIAL_DEMO.senha) {
      this.fase.set('entrou');
      return;
    }

    this.erroCredencial.set(true);
    this.tentativas.update((n) => n + 1);
    if (this.tentativas() >= MAX_TENTATIVAS) {
      this.fase.set('bloqueado');
      return;
    }
    this.senhaInputRef?.focus();
  }

  irParaEsqueciSenha(): void {
    this.fase.set('esqueci-email');
  }

  voltarParaLogin(): void {
    this.fase.set('login');
  }

  voltarParaEsqueciEmail(): void {
    this.fase.set('esqueci-email');
  }

  async onSubmitRecuperacaoEmail(event: Event): Promise<void> {
    event.preventDefault();
    this.tentouEnviarRecuperacao.set(true);
    this.fRecuperacao().markAsTouched();

    if (this.fRecuperacao().invalid()) {
      this.recuperacaoEmailInputRef?.focus();
      return;
    }

    this.fase.set('esqueci-nova-senha');
  }

  async onSubmitNovaSenha(event: Event): Promise<void> {
    event.preventDefault();
    this.tentouEnviarNovaSenha.set(true);
    this.fNovaSenha().markAsTouched();

    if (this.fNovaSenha().invalid()) {
      this.novaSenhaInputRef?.focus();
      return;
    }

    this.enviandoNovaSenha.set(true);
    // Redefinição simulada — sem rede.
    await new Promise<void>((resolve) => setTimeout(resolve, 500));
    this.enviandoNovaSenha.set(false);
    this.fase.set('esqueci-sucesso');
  }

  reiniciar(): void {
    this.fase.set('login');
    this.tentativas.set(0);
    this.erroCredencial.set(false);
    this.tentouEnviar.set(false);
    this.lembrarDeMim.set(false);
    this.f().reset({ email: '', senha: '' });
  }

  voltarAoLoginAposRecuperar(): void {
    this.fase.set('login');
    this.tentouEnviarRecuperacao.set(false);
    this.tentouEnviarNovaSenha.set(false);
    this.fRecuperacao().reset({ email: '' });
    this.fNovaSenha().reset({ senha: '' });
  }

  protected campoComErro(field: FieldTree<unknown>, tentou: Signal<boolean>): boolean {
    const state = field();
    return (state.touched() || tentou()) && state.invalid();
  }

  protected primeiroErro(field: FieldTree<unknown>): string {
    return field().errors()[0]?.message ?? '';
  }

  /** Teste do fluxo só por teclado: move o foco pro 1º campo inválido do login. */
  private focarPrimeiroInvalidoDoLogin(): void {
    if (this.f.email().invalid()) {
      this.emailInputRef?.focus();
      return;
    }
    if (this.f.senha().invalid()) {
      this.senhaInputRef?.focus();
    }
  }
}
