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
  CheckboxComponent,
  ChipSetComponent,
  EmptyStateComponent,
  IconButtonComponent,
  InputComponent,
  MenuComponent,
  PaginatorComponent,
  ProgressComponent,
  ThemeService,
  type ChipSetItem,
  type ChipSetSelectedEvent,
  type PaginatorPageEvent,
} from 'ng-m3';
import { EXEMPLO_TABELA_CODIGO } from './exemplo-tabela-codigo.generated';

export type ExemploTabelaEstado = 'carregando' | 'dados' | 'vazio';
export type PedidoStatus = 'pendente' | 'enviado' | 'entregue' | 'cancelado';
export type ColunaChave = 'id' | 'cliente' | 'data' | 'status' | 'valor';
export type OrdemDirecao = 'asc' | 'desc' | null;

export interface PedidoExemplo {
  readonly id: number;
  readonly cliente: string;
  readonly data: string;
  readonly status: PedidoStatus;
  readonly valor: number;
}

interface Coluna {
  readonly chave: ColunaChave;
  readonly rotulo: string;
  readonly alinhamento?: 'right';
}

const COLUNAS: readonly Coluna[] = [
  { chave: 'id', rotulo: 'Pedido' },
  { chave: 'cliente', rotulo: 'Cliente' },
  { chave: 'data', rotulo: 'Data' },
  { chave: 'status', rotulo: 'Status' },
  { chave: 'valor', rotulo: 'Valor', alinhamento: 'right' },
];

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

const PAGINA_TAMANHO = 10;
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

@Component({
  selector: 'app-exemplo-tabela',
  standalone: true,
  imports: [
    RouterLink,
    ButtonComponent,
    CheckboxComponent,
    ChipSetComponent,
    EmptyStateComponent,
    IconButtonComponent,
    InputComponent,
    MenuComponent,
    PaginatorComponent,
    ProgressComponent,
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
  protected readonly sortCol = signal<ColunaChave | null>(null);
  protected readonly sortDir = signal<OrdemDirecao>(null);
  protected readonly selecionados = signal<Set<number>>(new Set());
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

  protected readonly ordenados = computed<PedidoExemplo[]>(() => {
    const col = this.sortCol();
    const dir = this.sortDir();
    const linhas = this.filtrados();
    if (!col || !dir) return linhas;
    const sinal = dir === 'asc' ? 1 : -1;
    return [...linhas].sort((a, b) => {
      const av = a[col];
      const bv = b[col];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * sinal;
      return String(av).localeCompare(String(bv)) * sinal;
    });
  });

  protected readonly totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.ordenados().length / PAGINA_TAMANHO)),
  );

  protected readonly paginaItens = computed<PedidoExemplo[]>(() => {
    const ultima = this.totalPaginas() - 1;
    const pagina = Math.min(this.paginaAtual(), ultima);
    const inicio = pagina * PAGINA_TAMANHO;
    return this.ordenados().slice(inicio, inicio + PAGINA_TAMANHO);
  });

  protected readonly temSelecao = computed(() => this.selecionados().size > 0);

  protected readonly paginaTodaSelecionada = computed(() => {
    const itens = this.paginaItens();
    return itens.length > 0 && itens.every((p) => this.selecionados().has(p.id));
  });

  protected readonly paginaIndeterminada = computed(() => {
    const itens = this.paginaItens();
    const marcados = itens.filter((p) => this.selecionados().has(p.id));
    return marcados.length > 0 && marcados.length < itens.length;
  });

  protected readonly selecionadosLinhas = computed<PedidoExemplo[]>(() =>
    this.pedidos().filter((p) => this.selecionados().has(p.id)),
  );

  toggleTheme(): void {
    this.theme.setMode(this.isDark() ? 'light' : 'dark');
  }

  simularEstado(novoEstado: ExemploTabelaEstado): void {
    this.estado.set(novoEstado);
  }

  statusRotulo(status: PedidoStatus): string {
    return STATUS_ROTULO[status];
  }

  valorFormatado(valor: number): string {
    return valor.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' });
  }

  dataFormatada(iso: string): string {
    return new Date(`${iso}T00:00:00Z`).toLocaleDateString('pt-PT', { timeZone: 'UTC' });
  }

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

  onPaginaChange(_e: PaginatorPageEvent): void {
    this.menuAbertoId.set(null);
  }

  ariaSortFor(chave: ColunaChave): 'ascending' | 'descending' | 'none' {
    if (this.sortCol() !== chave || !this.sortDir()) return 'none';
    return this.sortDir() === 'asc' ? 'ascending' : 'descending';
  }

  sortIconFor(chave: ColunaChave): string {
    if (this.sortCol() !== chave) return 'unfold_more';
    return this.sortDir() === 'asc' ? 'arrow_upward' : 'arrow_downward';
  }

  cycleSort(chave: ColunaChave): void {
    if (this.sortCol() !== chave) {
      this.sortCol.set(chave);
      this.sortDir.set('asc');
    } else if (this.sortDir() === 'asc') {
      this.sortDir.set('desc');
    } else {
      this.sortCol.set(null);
      this.sortDir.set(null);
    }
    this.anuncio.set(
      this.sortDir()
        ? `Tabela ordenada por ${COLUNAS.find((c) => c.chave === this.sortCol())?.rotulo} (${this.sortDir() === 'asc' ? 'crescente' : 'decrescente'}).`
        : 'Ordenação removida.',
    );
  }

  linhaSelecionada(pedido: PedidoExemplo): boolean {
    return this.selecionados().has(pedido.id);
  }

  // `iu-checkbox` fica dentro de um <label> (pra clicar no texto também
  // marcar) — alguns browsers despacham o evento `change` do elemento
  // form-associated duas vezes nesse caso. Ler o `marcado` emitido e ESCREVER
  // esse estado (idempotente) em vez de alternar (toggle) deixa a 2ª
  // chamada, se houver, um no-op — nunca desfaz a 1ª.
  onLinhaCheckChange(pedido: PedidoExemplo, marcado: boolean): void {
    const next = new Set(this.selecionados());
    if (marcado) next.add(pedido.id);
    else next.delete(pedido.id);
    this.selecionados.set(next);
  }

  onSelecionarTodosPaginaChange(marcado: boolean): void {
    const ids = this.paginaItens().map((p) => p.id);
    const next = new Set(this.selecionados());
    if (marcado) ids.forEach((id) => next.add(id));
    else ids.forEach((id) => next.delete(id));
    this.selecionados.set(next);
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
