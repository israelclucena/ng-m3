import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Router } from '@angular/router';
import { SEARCH_INDEX, type SearchEntry } from './search-index';

function semAcento(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/**
 * Campo de busca fixo no topo de toda a demo: filtra componentes da
 * vitrine + páginas de exemplo por nome e palavra-chave (SEARCH_INDEX),
 * navega por teclado (setas + Enter) e fecha com Esc. Atalho global "/"
 * foca o campo de qualquer página, igual ao da busca local da vitrine
 * (apps/demo/src/app/showcase/showcase.ts) — os dois convivem porque o
 * listener da vitrine é registrado depois e vence quando ela está montada.
 */
@Component({
  selector: 'app-global-search',
  standalone: true,
  templateUrl: './global-search.html',
  styleUrl: './global-search.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GlobalSearchComponent {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);

  @ViewChild('campoBusca')
  private readonly campoBuscaRef?: ElementRef<HTMLInputElement>;

  readonly query = signal('');
  readonly aberto = signal(false);
  readonly activeIndex = signal(0);

  readonly resultados = computed<readonly SearchEntry[]>(() => {
    const termo = semAcento(this.query().trim());
    if (!termo) return [];
    return SEARCH_INDEX.filter((item) => item.keywords.includes(termo));
  });

  readonly activeDescendantId = computed(() => {
    if (!this.aberto() || this.resultados().length === 0) return null;
    return `busca-global-opcao-${this.activeIndex()}`;
  });

  readonly mensagemContagem = computed(() => {
    if (!this.aberto()) return '';
    const termo = this.query().trim();
    const n = this.resultados().length;
    if (n === 0) {
      return `Nenhum resultado para "${termo}". Tente: botão, formulário, tema.`;
    }
    return `${n} resultado${n === 1 ? '' : 's'} para "${termo}".`;
  });

  onQueryChange(value: string): void {
    this.query.set(value);
    this.activeIndex.set(0);
    this.aberto.set(value.trim().length > 0);
  }

  onFocus(): void {
    if (this.query().trim().length > 0) this.aberto.set(true);
  }

  onKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown': {
        if (!this.aberto() || this.resultados().length === 0) return;
        event.preventDefault();
        this.activeIndex.update((i) => (i + 1) % this.resultados().length);
        return;
      }
      case 'ArrowUp': {
        if (!this.aberto() || this.resultados().length === 0) return;
        event.preventDefault();
        this.activeIndex.update((i) => (i - 1 + this.resultados().length) % this.resultados().length);
        return;
      }
      case 'Enter': {
        if (!this.aberto() || this.resultados().length === 0) return;
        event.preventDefault();
        this.navegarPara(this.resultados()[this.activeIndex()]);
        return;
      }
      case 'Escape': {
        if (!this.aberto()) return;
        event.preventDefault();
        this.aberto.set(false);
        return;
      }
    }
  }

  navegarPara(item: SearchEntry): void {
    this.aberto.set(false);
    this.query.set('');
    this.activeIndex.set(0);
    const fragmento = item.routePath.includes('#') ? item.routePath.split('#')[1] : null;
    this.router.navigateByUrl(item.routePath).then(() => {
      if (!fragmento) return;
      setTimeout(() => this.focarFragmento(fragmento), 0);
    });
  }

  private focarFragmento(id: string): void {
    const alvo = this.document.getElementById(id);
    if (!alvo) return;
    alvo.scrollIntoView?.({ block: 'start' });
    if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
    (alvo as HTMLElement & { focus(options?: FocusOptions): void }).focus({ preventScroll: true });
  }

  /**
   * "/" foca a busca global de qualquer página, exceto quando o foco já
   * está num campo editável — mesmo critério da busca local da vitrine,
   * pra digitar "/" em outro campo não roubar o foco.
   */
  @HostListener('document:keydown', ['$event'])
  onGlobalKeydown(event: KeyboardEvent): void {
    if (event.key !== '/' || this.isEditableTarget(event.target)) return;
    event.preventDefault();
    this.campoBuscaRef?.nativeElement.focus();
  }

  private isEditableTarget(target: EventTarget | null): boolean {
    const el = target as HTMLElement | null;
    if (!el) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName ?? '';
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag.startsWith('MD-');
  }
}
