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
  CardComponent,
  EmptyStateComponent,
  ListComponent,
  ListItemComponent,
  NavRailComponent,
  TabsComponent,
  ThemeService,
  type NavMenuItem,
  type NavRailConfig,
  type NavRailNavigationEvent,
} from 'ng-m3';
import { PAINEL_EXEMPLO_CODIGO } from './painel-exemplo-codigo.generated';

interface PainelExemploStat {
  readonly label: string;
  readonly value: string;
  readonly change: string;
  readonly trend: 'up' | 'down' | 'neutral';
  readonly icon: string;
}

interface PainelExemploPedido {
  readonly id: number;
  readonly cliente: string;
  readonly resumo: string;
}

interface PainelExemploAtividade {
  readonly id: number;
  readonly titulo: string;
  readonly quando: string;
}

// Tipo mutável (não `readonly NavMenuItem[]`) de propósito: o campo é
// passado direto pro `[menuItems]` do iu-nav-rail, cujo input espera
// `NavMenuItem[]` — variância de `readonly` quebra o AOT (TS4104).
const MENU_ITEMS: NavMenuItem[] = [
  { id: 'painel', route: 'painel', label: 'Painel', icon: 'dashboard' },
  { id: 'relatorios', route: 'relatorios', label: 'Relatórios', icon: 'bar_chart' },
  { id: 'configuracoes', route: 'configuracoes', label: 'Configurações', icon: 'settings' },
];

const STATS: readonly PainelExemploStat[] = [
  { label: 'Receita no mês', value: 'R$ 48.230', change: '+12% vs. mês anterior', trend: 'up', icon: 'payments' },
  { label: 'Novos clientes', value: '312', change: '+8% vs. mês anterior', trend: 'up', icon: 'group' },
  { label: 'Chamados em aberto', value: '27', change: '+15% vs. mês anterior', trend: 'down', icon: 'support_agent' },
];

const PEDIDOS: readonly PainelExemploPedido[] = [
  { id: 1, cliente: 'Mariana Oliveira', resumo: 'Plano anual · pago há 2 dias' },
  { id: 2, cliente: 'Pedro Santos', resumo: 'Plano mensal · pago há 3 dias' },
  { id: 3, cliente: 'Clara Fernandes', resumo: 'Upgrade de plano · pago há 5 dias' },
  { id: 4, cliente: 'Rafael Costa', resumo: 'Plano mensal · pagamento pendente' },
  { id: 5, cliente: 'Beatriz Almeida', resumo: 'Plano anual · pago há 1 semana' },
];

const ATIVIDADES: readonly PainelExemploAtividade[] = [
  { id: 1, titulo: 'Novo pedido de Mariana Oliveira', quando: 'há 10 minutos' },
  { id: 2, titulo: 'Chamado #482 respondido pelo suporte', quando: 'há 1 hora' },
  { id: 3, titulo: 'Pedro Santos atualizou o método de pagamento', quando: 'há 3 horas' },
  { id: 4, titulo: 'Relatório mensal gerado automaticamente', quando: 'ontem' },
  { id: 5, titulo: 'Clara Fernandes fez upgrade de plano', quando: 'há 2 dias' },
];

const RAIL_CONFIG: NavRailConfig = { title: 'Exemplo', showDarkModeToggle: false };

@Component({
  selector: 'app-painel-exemplo',
  standalone: true,
  imports: [
    RouterLink,
    CardComponent,
    EmptyStateComponent,
    ListComponent,
    ListItemComponent,
    NavRailComponent,
    TabsComponent,
  ],
  templateUrl: './painel-exemplo.html',
  styleUrl: './painel-exemplo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class PainelExemploComponent {
  private readonly theme = inject(ThemeService);

  protected readonly isDark = this.theme.isDark;
  protected readonly codigo = PAINEL_EXEMPLO_CODIGO;
  protected readonly copiado = signal(false);
  protected readonly copiarAnuncio = signal('');

  /** Constante só pra reusar o mesmo mecanismo de `@switch`/`@case` das
   *  outras páginas de exemplo (gerador extrai o bloco por id). */
  protected readonly paginaId = 'painel';

  protected readonly menuItems = MENU_ITEMS;
  protected readonly railConfig = RAIL_CONFIG;
  protected readonly stats = STATS;
  protected readonly pedidos = PEDIDOS;
  protected readonly atividades = ATIVIDADES;

  protected readonly secaoAtiva = signal<string>('painel');
  protected readonly tabAtiva = signal(0);

  protected readonly secaoAtivaRotulo = computed(
    () => MENU_ITEMS.find((item) => item.id === this.secaoAtiva())?.label ?? '',
  );

  protected readonly anuncioSecao = computed(() => {
    const rotulo = this.secaoAtivaRotulo();
    return rotulo ? `Seção "${rotulo}" selecionada.` : '';
  });

  toggleTheme(): void {
    this.theme.setMode(this.isDark() ? 'light' : 'dark');
  }

  onNavegar(evento: NavRailNavigationEvent): void {
    this.selecionarSecao(evento.route);
  }

  selecionarSecao(id: string): void {
    this.secaoAtiva.set(id);
  }

  onTabChange(indice: number): void {
    this.tabAtiva.set(indice);
  }

  trendIcon(trend: PainelExemploStat['trend']): string {
    switch (trend) {
      case 'up':
        return 'trending_up';
      case 'down':
        return 'trending_down';
      default:
        return 'trending_flat';
    }
  }

  async copiarCodigo(): Promise<void> {
    await navigator.clipboard.writeText(this.codigo.code);
    this.copiado.set(true);
    this.copiarAnuncio.set('Código do exemplo de painel copiado.');
    setTimeout(() => {
      this.copiado.set(false);
      this.copiarAnuncio.set('');
    }, 2000);
  }
}
