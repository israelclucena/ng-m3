import {
  Component,
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent, CardComponent, ThemeService } from 'ng-m3';

interface ExemploCard {
  readonly route: string;
  readonly titulo: string;
  readonly descricao: string;
  readonly icon: string;
}

const EXEMPLOS: readonly ExemploCard[] = [
  {
    route: '/guia-formularios',
    titulo: 'Guia de formulários',
    descricao:
      'Os 6 controles ligados ao Signal Forms, com o estado ao vivo, código para copiar e os erros comuns.',
    icon: 'dynamic_form',
  },
  {
    route: '/exemplo-cadastro',
    titulo: 'Cadastro',
    descricao:
      'Formulário completo — texto, select, chips e checkbox — validado com o Signal Forms oficial do Angular.',
    icon: 'edit_note',
  },
  {
    route: '/exemplo-lista',
    titulo: 'Lista',
    descricao:
      'Busca, chips de filtro e os 4 estados (carregando, com dados, vazio, erro), sem rede.',
    icon: 'checklist',
  },
  {
    route: '/exemplo-painel',
    titulo: 'Painel',
    descricao:
      'Navegação lateral (vira barra no celular), abas e cartões de indicador com dados fixos.',
    icon: 'dashboard',
  },
  {
    route: '/exemplo-configuracoes',
    titulo: 'Configurações',
    descricao:
      'Interruptor, grupo de opções, seletor, controle deslizante e campo de texto — salvar/descartar com aviso de alterações não salvas.',
    icon: 'tune',
  },
  {
    route: '/exemplo-formulario-etapas',
    titulo: 'Formulário em etapas',
    descricao:
      'Assistente em 3 etapas — dados pessoais, endereço e revisão — com validação por etapa, voltar sem perder dados e envio simulado.',
    icon: 'checklist_rtl',
  },
  {
    route: '/exemplo-entrar',
    titulo: 'Entrar na conta',
    descricao:
      'Login com erro de credencial simulado, bloqueio após 3 tentativas e recuperação de senha em 2 passos.',
    icon: 'login',
  },
  {
    route: '/exemplo-tabela',
    titulo: 'Tabela',
    descricao:
      'Pedidos em tabela com ordenação por coluna, paginação, seleção e ação em lote — vira cartões no celular.',
    icon: 'table_rows',
  },
  {
    route: '/showcase',
    titulo: 'Vitrine de componentes',
    descricao:
      'Os componentes mais prontos da lib, um por um, com código copiável e selo de teste/axe.',
    icon: 'widgets',
  },
  {
    route: '/tema-ao-vivo',
    titulo: 'Tema ao vivo',
    descricao:
      'Escolha a cor principal (6 sugestões + seletor livre), claro/escuro, e copie as variáveis CSS geradas na hora.',
    icon: 'palette',
  },
];

const INSTALL_COMMAND = 'npm install ng-m3 @material/web';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, ButtonComponent, CardComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private readonly theme = inject(ThemeService);

  /** Segue o sistema até a pessoa escolher no botão. */
  protected readonly isDark = this.theme.isDark;
  protected readonly exemplos = EXEMPLOS;
  protected readonly installCommand = INSTALL_COMMAND;
  protected readonly copiado = signal(false);
  protected readonly copiarAnuncio = signal('');

  toggleTheme(): void {
    this.theme.setMode(this.isDark() ? 'light' : 'dark');
  }

  async copiarInstalacao(): Promise<void> {
    await navigator.clipboard.writeText(INSTALL_COMMAND);
    this.copiado.set(true);
    this.copiarAnuncio.set('Comando de instalação copiado.');
    setTimeout(() => {
      this.copiado.set(false);
      this.copiarAnuncio.set('');
    }, 2000);
  }
}
