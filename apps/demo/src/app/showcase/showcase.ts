import {
  Component,
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA,
  DestroyRef,
  ElementRef,
  HostListener,
  ViewChild,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  ButtonComponent,
  IconButtonComponent,
  CardComponent,
  CheckboxComponent,
  SwitchComponent,
  InputComponent,
  SelectComponent,
  TabsComponent,
  ListComponent,
  ListItemComponent,
  DialogComponent,
  ChipSetComponent,
  ThemeService,
} from 'ng-m3';
import { SHOWCASE_SELOS, type SeloComponente } from './showcase-selos.generated';
import { SHOWCASE_CODIGO } from './showcase-codigo.generated';
import { SHOWCASE_TECLADO, type TecladoComponente } from './showcase-teclado.generated';

export interface ShowcaseItem {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly code: string;
}

/**
 * Os 11 componentes mais prontos da lib: os mesmos já provados no catálogo
 * estático acima (variantes + estados cobertos, usados noutras apps).
 */
export const SHOWCASE_ITEMS: readonly ShowcaseItem[] = [
  {
    id: 'button',
    title: 'Button',
    description: 'Variantes M3, ícone opcional e estados (loading, disabled).',
    code: SHOWCASE_CODIGO['button'].code,
  },
  {
    id: 'icon-button',
    title: 'Icon Button',
    description: 'Botão de ícone standalone com variantes filled/tonal/outlined.',
    code: SHOWCASE_CODIGO['icon-button'].code,
  },
  {
    id: 'card',
    title: 'Card',
    description: 'Elevated/filled/outlined, com avatar e estado clicável.',
    code: SHOWCASE_CODIGO['card'].code,
  },
  {
    id: 'checkbox',
    title: 'Checkbox',
    description: 'Checked, indeterminate e disabled.',
    code: SHOWCASE_CODIGO['checkbox'].code,
  },
  {
    id: 'switch',
    title: 'Switch',
    description: 'On/off com ícones opcionais.',
    code: SHOWCASE_CODIGO['switch'].code,
  },
  {
    id: 'input',
    title: 'Input',
    description: 'Outlined/filled, ícones de prefixo/sufixo, erro e required.',
    code: SHOWCASE_CODIGO['input'].code,
  },
  {
    id: 'select',
    title: 'Select',
    description: 'Outlined/filled com md-select-option.',
    code: SHOWCASE_CODIGO['select'].code,
  },
  {
    id: 'tabs',
    title: 'Tabs',
    description: 'Primary e secondary tabs.',
    code: SHOWCASE_CODIGO['tabs'].code,
  },
  {
    id: 'chip',
    title: 'Chip',
    description: 'Assist, filter (selecionado) e input (removível).',
    code: SHOWCASE_CODIGO['chip'].code,
  },
  {
    id: 'list',
    title: 'List',
    description: 'Lista com supportingText e item disabled.',
    code: SHOWCASE_CODIGO['list'].code,
  },
  {
    id: 'dialog',
    title: 'Dialog',
    description: 'Modal M3 aberto/fechado por estado do host.',
    code: SHOWCASE_CODIGO['dialog'].code,
  },
] as const;

@Component({
  selector: 'app-showcase',
  standalone: true,
  imports: [
    RouterLink,
    ButtonComponent,
    IconButtonComponent,
    CardComponent,
    CheckboxComponent,
    SwitchComponent,
    InputComponent,
    SelectComponent,
    TabsComponent,
    ListComponent,
    ListItemComponent,
    DialogComponent,
    ChipSetComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './showcase.html',
  styleUrl: './showcase.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShowcaseComponent {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly theme = inject(ThemeService);

  /** Segue o sistema até a pessoa escolher no botão. */
  readonly isDark = this.theme.isDark;

  @ViewChild('searchInput', { read: ElementRef })
  private readonly searchInputRef?: ElementRef<HTMLElement>;

  readonly items = SHOWCASE_ITEMS;
  readonly copiedId = signal<string | null>(null);
  readonly copiedLinkId = signal<string | null>(null);
  readonly copyAnnouncement = signal('');
  readonly query = signal('');
  readonly filtroTeste = signal(false);
  readonly filtroAxe = signal(false);
  readonly filtroExemplo = signal(false);

  readonly filteredItems = computed(() => {
    const q = this.query().trim().toLowerCase();
    const teste = this.filtroTeste();
    const axe = this.filtroAxe();
    const exemplo = this.filtroExemplo();
    return this.items.filter((item) => {
      if (q && !item.title.toLowerCase().includes(q)) return false;
      if (!teste && !axe && !exemplo) return true;
      const selo = this.seloDe(item.id);
      if (teste && !selo.temTeste) return false;
      if (axe && selo.passaAxe !== true) return false;
      if (exemplo && !selo.temExemplo) return false;
      return true;
    });
  });

  /**
   * Mensagem do estado vazio: busca e filtros podem ficar sem resultado
   * juntos ou sozinhos, então a frase muda conforme o que está ativo.
   */
  readonly emptyStateMessage = computed(() => {
    const q = this.query().trim();
    const temFiltro = this.filtroTeste() || this.filtroAxe() || this.filtroExemplo();
    if (q && temFiltro) return `Nenhum componente encontrado para "${q}" com os filtros selecionados.`;
    if (q) return `Nenhum componente encontrado para "${q}".`;
    return 'Nenhum componente encontrado com os filtros selecionados.';
  });

  readonly showDialog = signal(false);

  constructor() {
    this.restoreBuscaEFiltrosDaUrl();

    afterNextRender(() => {
      this.scrollToFragment();
      const view = this.document.defaultView;
      if (!view) return;
      const onPopstate = () => this.restoreBuscaEFiltrosDaUrl();
      view.addEventListener('popstate', onPopstate);
      this.destroyRef.onDestroy(() => view.removeEventListener('popstate', onPopstate));
    });
  }

  /**
   * Selos vêm de SHOWCASE_SELOS (gerado por tools/gerar-selos-vitrine.mjs a
   * partir do repo real — arquivo .spec.ts/.stories.ts e axe-core), nunca
   * digitados à mão aqui.
   */
  seloDe(id: string): SeloComponente {
    return (
      SHOWCASE_SELOS[id] ?? {
        temTeste: false,
        temExemplo: false,
        passaAxe: null,
        violacoesAxe: null,
      }
    );
  }

  /**
   * Teclas suportadas pelo componente ("Teclado: ..."), vindas de
   * SHOWCASE_TECLADO (gerado por tools/gerar-teclado-vitrine.mjs a partir
   * de interação real de teclado contra o componente), nunca digitadas à
   * mão aqui.
   */
  tecladoDe(id: string): TecladoComponente {
    return SHOWCASE_TECLADO[id] ?? { tecladoOk: false, teclado: null };
  }

  /**
   * "/" foca a busca, exceto quando o foco já está num campo editável
   * (senão digitar "/" em qualquer outro input da página roubaria o foco).
   * Esc limpa busca+filtros, só quando a tecla partiu de dentro da própria
   * busca (checa event.target, não document.activeElement — funciona mesmo
   * com foco delegado por shadow DOM, onde o target já vem retargetado pro
   * host do campo).
   */
  @HostListener('document:keydown', ['$event'])
  onGlobalKeydown(event: KeyboardEvent): void {
    if (event.key === '/' && !this.isEditableTarget(event.target)) {
      event.preventDefault();
      this.focusSearch();
      return;
    }
    if (event.key === 'Escape' && this.isSearchTarget(event.target)) {
      event.preventDefault();
      this.limparBuscaEFiltros();
    }
  }

  toggleTheme(): void {
    this.theme.setMode(this.isDark() ? 'light' : 'dark');
  }

  focusSearch(): void {
    this.searchInputRef?.nativeElement
      .querySelector<HTMLElement & { focus(): void }>('md-outlined-text-field, md-filled-text-field')
      ?.focus();
  }

  private isEditableTarget(target: EventTarget | null): boolean {
    const el = target as HTMLElement | null;
    if (!el) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName ?? '';
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag.startsWith('MD-');
  }

  private isSearchTarget(target: EventTarget | null): boolean {
    const host = this.searchInputRef?.nativeElement;
    return !!host && target instanceof Node && host.contains(target);
  }

  onQueryChange(value: string): void {
    this.query.set(value);
    this.syncBuscaEFiltrosNaUrl();
  }

  toggleFiltroTeste(): void {
    this.filtroTeste.update((v) => !v);
    this.syncBuscaEFiltrosNaUrl();
  }

  toggleFiltroAxe(): void {
    this.filtroAxe.update((v) => !v);
    this.syncBuscaEFiltrosNaUrl();
  }

  toggleFiltroExemplo(): void {
    this.filtroExemplo.update((v) => !v);
    this.syncBuscaEFiltrosNaUrl();
  }

  limparBuscaEFiltros(): void {
    this.query.set('');
    this.filtroTeste.set(false);
    this.filtroAxe.set(false);
    this.filtroExemplo.set(false);
    this.syncBuscaEFiltrosNaUrl();
  }

  /**
   * Lê busca e filtros da query string (?q=&teste=1&axe=1&exemplo=1) pra
   * dentro dos signals — chamado na construção (link aberto direto/SSR) e
   * no popstate (voltar no navegador), nunca dispara escrita de volta na URL.
   */
  private restoreBuscaEFiltrosDaUrl(): void {
    const params = new URLSearchParams(this.document.location.search);
    this.query.set(params.get('q') ?? '');
    this.filtroTeste.set(params.get('teste') === '1');
    this.filtroAxe.set(params.get('axe') === '1');
    this.filtroExemplo.set(params.get('exemplo') === '1');
  }

  /**
   * Espelha os signals na query string via replaceState (não empilha
   * histórico a cada tecla/clique) preservando a âncora (#id) existente;
   * sem busca/filtro ativo a URL fica limpa (sem "?").
   */
  private syncBuscaEFiltrosNaUrl(): void {
    const view = this.document.defaultView;
    if (!view) return;

    const params = new URLSearchParams();
    const q = this.query().trim();
    if (q) params.set('q', q);
    if (this.filtroTeste()) params.set('teste', '1');
    if (this.filtroAxe()) params.set('axe', '1');
    if (this.filtroExemplo()) params.set('exemplo', '1');

    const qs = params.toString();
    const { pathname, hash } = this.document.location;
    const url = `${pathname}${qs ? `?${qs}` : ''}${hash}`;
    view.history.replaceState(view.history.state, '', url);
  }

  async copy(item: ShowcaseItem): Promise<void> {
    await navigator.clipboard.writeText(item.code);
    this.copiedId.set(item.id);
    this.copyAnnouncement.set(`Código do componente ${item.title} copiado.`);
    setTimeout(() => {
      if (this.copiedId() === item.id) {
        this.copiedId.set(null);
        this.copyAnnouncement.set('');
      }
    }, 2000);
  }

  async copyLink(item: ShowcaseItem): Promise<void> {
    const { origin, pathname } = this.document.location;
    await navigator.clipboard.writeText(`${origin}${pathname}#${item.id}`);
    this.copiedLinkId.set(item.id);
    setTimeout(() => {
      if (this.copiedLinkId() === item.id) {
        this.copiedLinkId.set(null);
      }
    }, 1500);
  }

  /**
   * Chamada só no browser (afterNextRender): abrir a URL com âncora
   * (ex.: /showcase#select) rola até o card do componente e move o foco
   * pra ele, pra quem navega por teclado ou leitor de tela chegar direto
   * no conteúdo em vez de no topo da página.
   */
  private scrollToFragment(): void {
    const hash = this.document.location.hash.replace(/^#/, '');
    if (!hash) return;

    const target = this.document.getElementById(hash);
    if (!target) return;

    target.scrollIntoView?.({ block: 'start' });
    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus({ preventScroll: true });
  }
}
