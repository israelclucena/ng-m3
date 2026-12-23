import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ExemploTabelaComponent } from './exemplo-tabela';

describe('ExemploTabelaComponent', () => {
  let fixture: ComponentFixture<ExemploTabelaComponent>;
  let component: ExemploTabelaComponent;
  let host: HTMLElement;
  let originalMatchMedia: typeof window.matchMedia;

  beforeEach(async () => {
    // jsdom não implementa matchMedia; ThemeService (injetado pela página)
    // chama no construtor — mesmo mock de lista-exemplo.spec.ts.
    originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: jest.fn(() => ({
        matches: false,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
      })),
    });

    await TestBed.configureTestingModule({
      imports: [ExemploTabelaComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ExemploTabelaComponent);
    component = fixture.componentInstance;
    host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
  });

  it('estado inicial é "dados": 60 pedidos, 10 por página, sem ordenação', () => {
    expect(component['estado']()).toBe('dados');
    expect(component['pedidos']().length).toBe(60);
    expect(component['ordenados']().length).toBe(60);
    expect(component['paginaItens']().length).toBe(10);
    expect(component['totalPaginas']()).toBe(6);
    expect(host.querySelectorAll('.exemplo-tabela__table tbody tr.exemplo-tabela__row').length).toBe(10);
  });

  // ── Paginação ──────────────────────────────────────────────────────────
  it('paginação: 6 páginas de 10, a última com o resto exato', () => {
    component['paginaAtual'].set(5);
    fixture.detectChanges();

    expect(component['paginaItens']().length).toBe(10);
    expect(component['paginaItens']()[0].id).toBe(1050);
  });

  it('paginação: mudar o filtro reseta a página para 0', () => {
    component['paginaAtual'].set(3);
    component['onBuscaInput']('ana');
    fixture.detectChanges();

    expect(component['paginaAtual']()).toBe(0);
  });

  it('paginação: página clampa quando o total de linhas encolhe', () => {
    component['paginaAtual'].set(5);
    component['busca'].set('ana souza');
    fixture.detectChanges();

    // "Ana Souza" aparece a cada 15 pedidos em 60 → 4 linhas, 1 página só
    expect(component['filtrados']().length).toBe(4);
    expect(component['paginaItens']().length).toBe(4);
  });

  // ── Ordenação ──────────────────────────────────────────────────────────
  it('ordenação: 1º clique em "valor" ordena crescente, aria-sort="ascending"', () => {
    component['cycleSort']('valor');
    fixture.detectChanges();

    const valores = component['ordenados']().map((p) => p.valor);
    const ordenado = [...valores].sort((a, b) => a - b);
    expect(valores).toEqual(ordenado);
    expect(component['ariaSortFor']('valor')).toBe('ascending');
  });

  it('ordenação: 2º clique na mesma coluna inverte para decrescente', () => {
    component['cycleSort']('valor');
    component['cycleSort']('valor');
    fixture.detectChanges();

    const valores = component['ordenados']().map((p) => p.valor);
    const ordenado = [...valores].sort((a, b) => b - a);
    expect(valores).toEqual(ordenado);
    expect(component['ariaSortFor']('valor')).toBe('descending');
  });

  it('ordenação: 3º clique remove a ordenação (volta à ordem original)', () => {
    component['cycleSort']('cliente');
    component['cycleSort']('cliente');
    component['cycleSort']('cliente');
    fixture.detectChanges();

    expect(component['sortCol']()).toBeNull();
    expect(component['ariaSortFor']('cliente')).toBe('none');
    expect(component['ordenados']()).toEqual(component['filtrados']());
  });

  it('ordenação: th da coluna ordenada expõe aria-sort no DOM', () => {
    component['cycleSort']('id');
    fixture.detectChanges();

    const ths = Array.from(host.querySelectorAll('.exemplo-tabela__table thead th'));
    const thPedido = ths.find((th) => th.textContent?.includes('Pedido'));
    expect(thPedido?.getAttribute('aria-sort')).toBe('ascending');
  });

  // ── Seleção e ação em lote ─────────────────────────────────────────────
  it('seleção: marcar uma linha liga a barra de ação em lote', () => {
    const pedido = component['paginaItens']()[0];
    component['onLinhaCheckChange'](pedido, true);
    fixture.detectChanges();

    expect(component['temSelecao']()).toBe(true);
    expect(component['selecionadosLinhas']().length).toBe(1);
    expect(host.querySelector('.exemplo-tabela__lote')).toBeTruthy();
  });

  it('seleção: marcar todos da página liga o checkbox do cabeçalho e desmarcar o indeterminado', () => {
    for (const p of component['paginaItens']()) component['onLinhaCheckChange'](p, true);
    fixture.detectChanges();
    expect(component['paginaTodaSelecionada']()).toBe(true);
    expect(component['paginaIndeterminada']()).toBe(false);

    component['onLinhaCheckChange'](component['paginaItens']()[0], false);
    fixture.detectChanges();
    expect(component['paginaIndeterminada']()).toBe(true);
  });

  it('seleção: 2 eventos "change" seguidos com o mesmo marcado (duplo despacho do browser num form-associated custom element dentro de <label>) não desfazem a marcação', () => {
    const pedido = component['paginaItens']()[0];
    component['onLinhaCheckChange'](pedido, true);
    component['onLinhaCheckChange'](pedido, true);
    fixture.detectChanges();

    expect(component['linhaSelecionada'](pedido)).toBe(true);
    expect(component['temSelecao']()).toBe(true);
  });

  it('ação em lote: marcar selecionados como "enviado" atualiza o status e limpa a seleção', () => {
    const alvo = component['pedidos']()[0];
    component['onLinhaCheckChange'](alvo, true);
    fixture.detectChanges();

    component['aplicarAcaoLote']('enviado');
    fixture.detectChanges();

    expect(component['pedidos']().find((p) => p.id === alvo.id)?.status).toBe('enviado');
    expect(component['temSelecao']()).toBe(false);
    expect(component['anuncio']()).toContain('Enviado');
  });

  it('menu de linha: ação individual atualiza o status e fecha o menu', () => {
    const alvo = component['pedidos']()[0];
    component['toggleMenu'](alvo.id);
    expect(component['menuAbertoId']()).toBe(alvo.id);

    component['acaoLinha'](alvo, 'cancelado');
    fixture.detectChanges();

    expect(component['pedidos']().find((p) => p.id === alvo.id)?.status).toBe('cancelado');
    expect(component['menuAbertoId']()).toBeNull();
  });

  // ── Busca e filtro por status ────────────────────────────────────────
  it('busca filtra por cliente (ignora acento/caixa) e por nº do pedido', () => {
    component['onBuscaInput']('ANA SOUZA');
    fixture.detectChanges();
    expect(component['filtrados']().every((p) => p.cliente === 'Ana Souza')).toBe(true);

    component['onBuscaInput']('1000');
    fixture.detectChanges();
    expect(component['filtrados']().length).toBe(1);
    expect(component['filtrados']()[0].id).toBe(1000);
  });

  it('chip de status filtra os pedidos pelo status escolhido', () => {
    component['onStatusChipChange']({
      item: { id: 'cancelado', label: 'Cancelado', variant: 'filter' },
      index: 0,
      selected: true,
    });
    fixture.detectChanges();

    expect(component['filtrados']().length).toBeGreaterThan(0);
    expect(component['filtrados']().every((p) => p.status === 'cancelado')).toBe(true);
  });

  it('busca sem resultado mostra a mensagem de "nenhum pedido" na tabela', () => {
    component['onBuscaInput']('zzz-inexistente');
    fixture.detectChanges();

    expect(component['paginaItens']().length).toBe(0);
    expect(host.querySelector('.exemplo-tabela__sem-resultado')).toBeTruthy();
  });

  // ── Estados carregando/vazio ─────────────────────────────────────────
  it('estado "carregando" mostra status com iu-progress, sem a tabela', () => {
    component['simularEstado']('carregando');
    fixture.detectChanges();

    expect(host.querySelector('[role="status"]')).toBeTruthy();
    expect(host.querySelector('iu-progress')).toBeTruthy();
    expect(host.querySelector('.exemplo-tabela__table')).toBeFalsy();
  });

  it('estado "vazio" mostra iu-empty-state com orientação', () => {
    component['simularEstado']('vazio');
    fixture.detectChanges();

    expect(host.querySelector('iu-empty-state')).toBeTruthy();
    expect(host.textContent).toContain('Nenhum pedido por aqui');
  });

  it('botão de copiar código escreve no clipboard e anuncia via aria-live', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    const botao = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Copiar código'),
    );
    if (!botao) throw new Error('botão "Copiar código" não encontrado');
    botao.click();
    await Promise.resolve();
    fixture.detectChanges();

    expect(writeText).toHaveBeenCalledWith(component['codigo'].code);
    expect(component['copiarAnuncio']()).toContain('copiado');
  });
});
