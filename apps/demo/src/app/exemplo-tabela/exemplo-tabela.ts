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
  ChipSetComponent,
  DataTableComponent,
  EmptyStateComponent,
  IconButtonComponent,
  InputComponent,
  MenuComponent,
  ThemeService,
  type ChipSetItem,
  type ChipSetSelectedEvent,
  type DataTableColumn,
  type DataTableLabels,
  type SortState,
} from 'ng-m3';
import { EXEMPLO_TABELA_CODIGO } from './exemplo-tabela-codigo.generated';

export type ExemploTabelaEstado = 'carregando' | 'dados' | 'vazio';
export type PedidoStatus = 'pendente' | 'enviado' | 'entregue' | 'cancelado';

export interface PedidoExemplo {
  readonly id: number;
  readonly cliente: string;
  readonly data: string;
  readonly status: PedidoStatus;
  readonly valor: number;
}

const STATUS_ROTULO: Record<PedidoStatus, string> = {
  pendente: 'Pendente',
  enviado: 'Enviado',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};

const STATUS_OPCOES: readonly PedidoStatus[] = ['pendente', 'enviado', 'entregue', 'cancelado'];

const CLIENTES: readonly string[] = [
  'Ana Souza', 'Bruno Lima', 'Carla Dias', 'Diego Alves', 'Elisa Martins',
  'Fábio Rocha', 'Gabriela Nunes', 'Hugo Teixeira', 'Inês Pereira', 'João Castro',
  'Leonor Costa', 'Marco Antunes', 'Nádia Ferreira', 'Otávio Ramos', 'Paula Mendes',
];

const DIA_MS = 24 * 60 * 60 * 1000;

function gerarPedidos(total: number): PedidoExemplo[] {
  const base = Date.UTC(2026, 9, 1);
  const pedidos: PedidoExemplo[] = [];
  for (let i = 0; i < total; i++) {
    const cliente = CLIENTES[i % CLIENTES.length];
    const status = STATUS_OPCOES[i % STATUS_OPCOES.length];
    const data = new Date(base + i * DIA_MS).toISOString().slice(0, 10);
    const valor = Math.round((19.9 + ((i * 37) % 480)) * 100) / 100;
    pedidos.push({ id: 1000 + i, cliente, data, status, valor });
  }
  return pedidos;
}

function semAcento(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function dataFormatada(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('pt-PT', { timeZone: 'UTC' });
}

function valorFormatado(valor: number): string {
  return valor.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' });
}

const COLUNAS: DataTableColumn<PedidoExemplo>[] = [
  { key: 'id', label: 'Pedido', sortable: true, format: (id) => `#${id}` },
  { key: 'cliente', label: 'Cliente', sortable: true },
  { key: 'data', label: 'Data', sortable: true, format: dataFormatada },
  { key: 'status', label: 'Status', sortable: true, format: (status: PedidoStatus) => STATUS_ROTULO[status] },
  { key: 'valor', label: 'Valor', sortable: true, align: 'end', format: valorFormatado },
];

const ROTULOS: Partial<DataTableLabels<PedidoExemplo>> = {
  select: 'Selecionar',
  selectAll: 'Selecionar todos os pedidos desta página',
  selectRow: (pedido) => `Selecionar pedido ${pedido.id}`,
  actions: 'Ações',
  loading: 'Carregando pedidos…',
  sortBy: 'Ordenar por',
  unsorted: 'Ordem original',
  ascending: 'crescente',
  descending: 'decrescente',
  firstPage: 'Primeira página',
  previousPage: 'Página anterior',
  nextPage: 'Próxima página',
  lastPage: 'Última página',
  range: (inicio, fim, total) => (total ? `${inicio}–${fim} de ${total}` : 'Nenhum resultado'),
};

// O md-menu-item não dispara `click` com Enter nem Espaço; o template ouve os três.
const ACOES_DA_LINHA: readonly { status: PedidoStatus; rotulo: string }[] = [
  { status: 'enviado', rotulo: 'Marcar como enviado' },
  { status: 'entregue', rotulo: 'Marcar como entregue' },
  { status: 'cancelado', rotulo: 'Cancelar pedido' },
];

@Component({
  selector: 'app-exemplo-tabela',
  standalone: true,
  imports: [
    RouterLink,
    ButtonComponent,
    ChipSetComponent,
    DataTableComponent,
    EmptyStateComponent,
    IconButtonComponent,
    InputComponent,
    MenuComponent,
  ],
  templateUrl: './exemplo-tabela.html',
  styleUrl: './exemplo-tabela.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ExemploTabelaComponent {
  private readonly theme = inject(ThemeService);

  protected readonly isDark = this.theme.isDark;
  protected readonly codigo = EXEMPLO_TABELA_CODIGO;
  protected readonly copiado = signal(false);
  protected readonly copiarAnuncio = signal('');

  protected readonly colunas = COLUNAS;
  protected readonly rotulos = ROTULOS;
  protected readonly acoesDaLinha = ACOES_DA_LINHA;

  protected readonly estado = signal<ExemploTabelaEstado>('dados');
  protected readonly estados: readonly { valor: ExemploTabelaEstado; rotulo: string }[] = [
    { valor: 'carregando', rotulo: 'Carregando' },
    { valor: 'dados', rotulo: 'Com dados' },
    { valor: 'vazio', rotulo: 'Vazio' },
  ];

  protected readonly pedidos = signal<PedidoExemplo[]>(gerarPedidos(60));
  protected readonly busca = signal('');
  protected readonly statusSelecionados = signal<PedidoStatus[]>([]);
  protected readonly paginaAtual = signal(0);
  protected readonly selecionados = signal<ReadonlySet<number>>(new Set());
  protected readonly menuAbertoId = signal<number | null>(null);
  protected readonly anuncio = signal('');

  protected readonly statusChips = computed<ChipSetItem[]>(() =>
    STATUS_OPCOES.map((status) => ({
      id: status,
      variant: 'filter' as const,
      label: STATUS_ROTULO[status],
      selected: this.statusSelecionados().includes(status),
    })),
  );

  protected readonly filtrados = computed<PedidoExemplo[]>(() => {
    const status = this.statusSelecionados();
    const termo = semAcento(this.busca().trim());
    return this.pedidos().filter((pedido) => {
      const passaStatus = status.length === 0 || status.includes(pedido.status);
      const passaBusca =
        termo === '' ||
        semAcento(pedido.cliente).includes(termo) ||
        String(pedido.id).includes(termo);
      return passaStatus && passaBusca;
    });
  });

  protected readonly temSelecao = computed(() => this.selecionados().size > 0);

  protected readonly selecionadosLinhas = computed<PedidoExemplo[]>(() =>
    this.pedidos().filter((p) => this.selecionados().has(p.id)),
  );

  toggleTheme(): void {
    this.theme.setMode(this.isDark() ? 'light' : 'dark');
  }

  simularEstado(novoEstado: ExemploTabelaEstado): void {
    this.estado.set(novoEstado);
  }

  protected readonly classeDaLinha = (): string => 'exemplo-tabela__row';
  protected readonly porId = (pedido: PedidoExemplo): number => pedido.id;

  onBuscaInput(valor: string): void {
    this.busca.set(valor);
    this.paginaAtual.set(0);
  }

  onStatusChipChange(e: ChipSetSelectedEvent): void {
    const status = e.item.id as PedidoStatus;
    this.statusSelecionados.update((atual) =>
      e.selected ? [...atual, status] : atual.filter((v) => v !== status),
    );
    this.paginaAtual.set(0);
  }

  onOrdenar({ column, direction }: SortState): void {
    const coluna = COLUNAS.find((c) => c.key === column)?.label;
    this.anuncio.set(
      direction === 'none'
        ? 'Ordenação removida.'
        : `Tabela ordenada por ${coluna} (${direction === 'asc' ? 'crescente' : 'decrescente'}).`,
    );
  }

  limparSelecao(): void {
    this.selecionados.set(new Set());
    this.anuncio.set('Seleção removida.');
  }

  aplicarAcaoLote(novoStatus: PedidoStatus): void {
    const ids = this.selecionados();
    const total = ids.size;
    this.pedidos.update((atual) =>
      atual.map((p) => (ids.has(p.id) ? { ...p, status: novoStatus } : p)),
    );
    this.selecionados.set(new Set());
    this.anuncio.set(`${total} ${total === 1 ? 'pedido atualizado' : 'pedidos atualizados'} para "${STATUS_ROTULO[novoStatus]}".`);
  }

  toggleMenu(id: number): void {
    this.menuAbertoId.set(this.menuAbertoId() === id ? null : id);
  }

  fecharMenu(): void {
    this.menuAbertoId.set(null);
  }

  acaoLinha(pedido: PedidoExemplo, novoStatus: PedidoStatus): void {
    this.pedidos.update((atual) =>
      atual.map((p) => (p.id === pedido.id ? { ...p, status: novoStatus } : p)),
    );
    this.menuAbertoId.set(null);
    this.anuncio.set(`Pedido ${pedido.id} atualizado para "${STATUS_ROTULO[novoStatus]}".`);
  }

  async copiarCodigo(): Promise<void> {
    await navigator.clipboard.writeText(this.codigo.code);
    this.copiado.set(true);
    this.copiarAnuncio.set('Código do exemplo de tabela copiado.');
    setTimeout(() => {
      this.copiado.set(false);
      this.copiarAnuncio.set('');
    }, 2000);
  }
}
