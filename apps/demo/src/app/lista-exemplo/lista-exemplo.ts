import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ChipSetComponent,
  EmptyStateComponent,
  InputComponent,
  ListComponent,
  ListItemComponent,
  ProgressComponent,
  ThemeService,
  type ChipSetItem,
  type ChipSetSelectedEvent,
} from 'ng-m3';
import { LISTA_EXEMPLO_CODIGO } from './lista-exemplo-codigo.generated';

export type ListaExemploEstado = 'carregando' | 'dados' | 'vazio' | 'erro';

interface TarefaExemplo {
  id: number;
  titulo: string;
  responsavel: string;
  categoria: 'Frontend' | 'Backend' | 'Design' | 'Testes';
}

const CATEGORIAS = ['Frontend', 'Backend', 'Design', 'Testes'] as const;

const TAREFAS: readonly TarefaExemplo[] = [
  { id: 1, titulo: 'Revisar contraste dos chips no tema escuro', responsavel: 'Ana Souza', categoria: 'Design' },
  { id: 2, titulo: 'Adicionar paginação ao data-table', responsavel: 'Bruno Lima', categoria: 'Frontend' },
  { id: 3, titulo: 'Cobrir Signal Forms com testes de teclado', responsavel: 'Carla Dias', categoria: 'Testes' },
  { id: 4, titulo: 'Expor endpoint de métricas do catálogo', responsavel: 'Diego Alves', categoria: 'Backend' },
  { id: 5, titulo: 'Padronizar estados de carregamento entre páginas', responsavel: 'Ana Souza', categoria: 'Frontend' },
  { id: 6, titulo: 'Auditar axe nas páginas de exemplo', responsavel: 'Carla Dias', categoria: 'Testes' },
  { id: 7, titulo: 'Revisar schema de validação do cadastro', responsavel: 'Diego Alves', categoria: 'Backend' },
  { id: 8, titulo: 'Atualizar tokens de cor da marca', responsavel: 'Ana Souza', categoria: 'Design' },
];

function semAcento(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

@Component({
  selector: 'app-lista-exemplo',
  standalone: true,
  imports: [
    RouterLink,
    ChipSetComponent,
    EmptyStateComponent,
    InputComponent,
    ListComponent,
    ListItemComponent,
    ProgressComponent,
  ],
  templateUrl: './lista-exemplo.html',
  styleUrl: './lista-exemplo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListaExemploComponent {
  private readonly theme = inject(ThemeService);

  protected readonly isDark = this.theme.isDark;
  protected readonly codigo = LISTA_EXEMPLO_CODIGO;
  protected readonly copiado = signal(false);
  protected readonly copiarAnuncio = signal('');

  protected readonly estado = signal<ListaExemploEstado>('dados');
  protected readonly estados: readonly { valor: ListaExemploEstado; rotulo: string }[] = [
    { valor: 'carregando', rotulo: 'Carregando' },
    { valor: 'dados', rotulo: 'Com dados' },
    { valor: 'vazio', rotulo: 'Vazio' },
    { valor: 'erro', rotulo: 'Erro' },
  ];

  protected readonly busca = signal('');
  protected readonly categoriasSelecionadas = signal<string[]>([]);

  protected readonly categoriasChips = computed<ChipSetItem[]>(() =>
    CATEGORIAS.map((categoria) => ({
      variant: 'filter' as const,
      label: categoria,
      selected: this.categoriasSelecionadas().includes(categoria),
    })),
  );

  protected readonly itensFiltrados = computed<TarefaExemplo[]>(() => {
    const categorias = this.categoriasSelecionadas();
    const termo = semAcento(this.busca().trim());
    return TAREFAS.filter((tarefa) => {
      const passaCategoria = categorias.length === 0 || categorias.includes(tarefa.categoria);
      const passaBusca =
        termo === '' ||
        semAcento(tarefa.titulo).includes(termo) ||
        semAcento(tarefa.responsavel).includes(termo);
      return passaCategoria && passaBusca;
    });
  });

  protected readonly anuncioResultado = computed(() => {
    if (this.estado() !== 'dados') return '';
    const total = this.itensFiltrados().length;
    const sufixoBusca = this.busca().trim() ? ` para "${this.busca().trim()}"` : '';
    if (total === 0) return `Nenhum item encontrado${sufixoBusca}.`;
    return `${total} ${total === 1 ? 'item encontrado' : 'itens encontrados'}${sufixoBusca}.`;
  });

  toggleTheme(): void {
    this.theme.setMode(this.isDark() ? 'light' : 'dark');
  }

  simularEstado(novoEstado: ListaExemploEstado): void {
    this.estado.set(novoEstado);
  }

  /** Simula uma nova tentativa bem-sucedida após um erro — sem rede real. */
  async tentarNovamente(): Promise<void> {
    this.estado.set('carregando');
    await new Promise<void>((resolve) => setTimeout(resolve, 500));
    this.estado.set('dados');
  }

  onCategoriaChange(e: ChipSetSelectedEvent): void {
    const categoria = e.item.label;
    this.categoriasSelecionadas.update((atual) =>
      e.selected ? [...atual, categoria] : atual.filter((v) => v !== categoria),
    );
  }

  async copiarCodigo(): Promise<void> {
    await navigator.clipboard.writeText(this.codigo.code);
    this.copiado.set(true);
    this.copiarAnuncio.set('Código do exemplo de lista copiado.');
    setTimeout(() => {
      this.copiado.set(false);
      this.copiarAnuncio.set('');
    }, 2000);
  }
}
