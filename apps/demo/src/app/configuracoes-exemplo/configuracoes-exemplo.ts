import {
  Component,
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormField, form, max, min } from '@angular/forms/signals';
import {
  ButtonComponent,
  CardComponent,
  InputComponent,
  RadioComponent,
  RadioGroupComponent,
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
    FormField,
    InputComponent,
    RadioComponent,
    RadioGroupComponent,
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
  /** Rascunho em edição — fonte única que o `form()` oficial observa; todo controlo da página escreve aqui via `[formField]`, nunca direto em `salvo`. */
  protected readonly model = signal<ConfiguracoesExemploModel>(this.salvo());
  protected readonly f = form(this.model, (path) => {
    // min/max do volume vêm do schema, não de [min]/[max] no template — o
    // nó com [formField] proíbe essas 2 bindings (NG8022) porque o próprio
    // FormField já as repassa ao componente a partir daqui.
    min(path.volumeAlertas, 0);
    max(path.volumeAlertas, 100);
  });

  protected readonly alterado = computed(
    () => JSON.stringify(this.model()) !== JSON.stringify(this.salvo()),
  );

  protected readonly statusAnuncio = signal('');

  toggleTheme(): void {
    this.theme.setMode(this.isDark() ? 'light' : 'dark');
  }

  salvar(): void {
    this.salvo.set(this.model());
    this._persistir(this.model());
    this.statusAnuncio.set('Configurações salvas.');
  }

  descartar(): void {
    this.f().reset(this.salvo());
    this.statusAnuncio.set('Alterações descartadas.');
  }

  /** Só reseta o rascunho — o padrão ainda precisa de "Salvar" pra persistir, igual a qualquer outra alteração. */
  voltarPadrao(): void {
    this.f().reset({ ...PADRAO });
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
