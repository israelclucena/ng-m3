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
  ButtonComponent,
  CardComponent,
  InputComponent,
  RadioComponent,
  SelectComponent,
  SliderComponent,
  SwitchComponent,
  ThemeService,
} from 'ng-m3';
import { CONFIGURACOES_EXEMPLO_CODIGO } from './configuracoes-exemplo-codigo.generated';

export interface ConfiguracoesExemploModel {
  notificacoesEmail: boolean;
  notificacoesPush: boolean;
  tema: 'claro' | 'escuro' | 'sistema';
  idioma: string;
  volumeAlertas: number;
  nomeExibicao: string;
}

const PADRAO: ConfiguracoesExemploModel = {
  notificacoesEmail: true,
  notificacoesPush: false,
  tema: 'sistema',
  idioma: 'pt-BR',
  volumeAlertas: 50,
  nomeExibicao: '',
};

const TEMA_OPCOES = [
  { value: 'claro', label: 'Claro' },
  { value: 'escuro', label: 'Escuro' },
  { value: 'sistema', label: 'Automático (sistema)' },
] as const;

const IDIOMA_OPCOES = [
  { value: 'pt-BR', label: 'Português (Brasil)' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
] as const;

const STORAGE_KEY = 'ngm3-exemplo-configuracoes';

@Component({
  selector: 'app-configuracoes-exemplo',
  standalone: true,
  imports: [
    RouterLink,
    ButtonComponent,
    CardComponent,
    InputComponent,
    RadioComponent,
    SelectComponent,
    SliderComponent,
    SwitchComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './configuracoes-exemplo.html',
  styleUrl: './configuracoes-exemplo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfiguracoesExemploComponent {
  private readonly theme = inject(ThemeService);

  // Único valor possível de `@switch`/`@case` abaixo — garante que o trecho
  // copiável (extraído por tools/gerar-codigo-configuracoes-exemplo.mjs,
  // mesma função usada pela vitrine) sempre renderiza, mas reusa
  // literalmente a mecânica de fonte única das outras páginas.
  protected readonly paginaId = 'configuracoes';

  protected readonly isDark = this.theme.isDark;
  protected readonly codigo = CONFIGURACOES_EXEMPLO_CODIGO;
  protected readonly copiado = signal(false);
  protected readonly copiarAnuncio = signal('');

  protected readonly temaOpcoes = TEMA_OPCOES;
  protected readonly idiomaOpcoes = IDIOMA_OPCOES;

  /** Último estado persistido no navegador — a linha de base que o aviso de alterações não salvas compara contra o rascunho. */
  protected readonly salvo = signal<ConfiguracoesExemploModel>(this._carregar());
  /** Rascunho em edição — todo controlo da página escreve aqui, nunca direto em `salvo`. */
  protected readonly draft = signal<ConfiguracoesExemploModel>(this.salvo());

  protected readonly alterado = computed(
    () => JSON.stringify(this.draft()) !== JSON.stringify(this.salvo()),
  );

  protected readonly statusAnuncio = signal('');

  toggleTheme(): void {
    this.theme.setMode(this.isDark() ? 'light' : 'dark');
  }

  // `SwitchComponent.change`/`RadioComponent.change` emitem o valor certo
  // (boolean/string) na 1ª chamada, síncrona ao Output — mas o `change`
  // nativo do `md-switch`/`md-radio` interno continua subindo pelo DOM
  // (ViewEncapsulation.None não tem shadow root pra conter o bubble) e
  // alcança este mesmo `(change)` no host `<iu-switch>`/`<iu-radio>` como
  // listener nativo, chamando o handler de novo com o `Event` cru por
  // cima do valor certo. Guarda de tipo ignora essa 2ª chamada.
  atualizarNotificacoesEmail(valor: boolean | Event): void {
    if (typeof valor !== 'boolean') return;
    this.draft.update((d) => ({ ...d, notificacoesEmail: valor }));
  }

  atualizarNotificacoesPush(valor: boolean | Event): void {
    if (typeof valor !== 'boolean') return;
    this.draft.update((d) => ({ ...d, notificacoesPush: valor }));
  }

  atualizarTema(valor: string | Event): void {
    if (typeof valor !== 'string') return;
    this.draft.update((d) => ({ ...d, tema: valor as ConfiguracoesExemploModel['tema'] }));
  }

  atualizarIdioma(evento: Event): void {
    const valor = (evento.target as HTMLElement & { value?: string }).value ?? '';
    this.draft.update((d) => ({ ...d, idioma: valor }));
  }

  atualizarVolume(valor: number | { start: number; end: number }): void {
    if (typeof valor !== 'number') return; // slider aqui nunca é [range]="true"
    this.draft.update((d) => ({ ...d, volumeAlertas: valor }));
  }

  atualizarNome(valor: string): void {
    this.draft.update((d) => ({ ...d, nomeExibicao: valor }));
  }

  salvar(): void {
    this.salvo.set(this.draft());
    this._persistir(this.draft());
    this.statusAnuncio.set('Configurações salvas.');
  }

  descartar(): void {
    this.draft.set(this.salvo());
    this.statusAnuncio.set('Alterações descartadas.');
  }

  /** Só reseta o rascunho — o padrão ainda precisa de "Salvar" pra persistir, igual a qualquer outra alteração. */
  voltarPadrao(): void {
    this.draft.set({ ...PADRAO });
    this.statusAnuncio.set('Valores padrão carregados no formulário — clique em "Salvar" para aplicar.');
  }

  async copiarCodigo(): Promise<void> {
    await navigator.clipboard.writeText(this.codigo.code);
    this.copiado.set(true);
    this.copiarAnuncio.set('Código do exemplo de configurações copiado.');
    setTimeout(() => {
      this.copiado.set(false);
      this.copiarAnuncio.set('');
    }, 2000);
  }

  private _carregar(): ConfiguracoesExemploModel {
    if (typeof localStorage === 'undefined') return { ...PADRAO };
    const bruto = localStorage.getItem(STORAGE_KEY);
    if (!bruto) return { ...PADRAO };
    try {
      return { ...PADRAO, ...JSON.parse(bruto) };
    } catch {
      return { ...PADRAO };
    }
  }

  private _persistir(valor: ConfiguracoesExemploModel): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(valor));
  }
}
