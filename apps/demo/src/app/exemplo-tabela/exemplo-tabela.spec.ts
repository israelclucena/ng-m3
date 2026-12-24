import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ExemploTabelaComponent } from './exemplo-tabela';

describe('ExemploTabelaComponent', () => {
  let fixture: ComponentFixture<ExemploTabelaComponent>;
  let component: ExemploTabelaComponent;
  let host: HTMLElement;
  let originalMatchMedia: typeof window.matchMedia;

  const linhas = () => Array.from(host.querySelectorAll<HTMLElement>('.exemplo-tabela__table tr.exemplo-tabela__row'));
  const coluna = (rotulo: string) =>
    linhas().map((linha) => linha.querySelector(`td[data-label="${rotulo}"]`)?.textContent?.trim());
  const cabecalho = (rotulo: string) =>
    Array.from(host.querySelectorAll<HTMLElement>('.exemplo-tabela__table thead th')).find((th) =>
      th.textContent?.includes(rotulo),
    ) as HTMLElement;
  const clicar = (alvo: Element | null | undefined) => {
    (alvo as HTMLElement).click();
    fixture.detectChanges();
  };
  const alternar = (checkbox: Element | null) => {
    const alvo = checkbox as HTMLElement & { checked: boolean };
    alvo.checked = !alvo.checked;
    alvo.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
  };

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
    expect(linhas().length).toBe(10);
    expect(host.textContent).toContain('1–10 de 60');
    expect(cabecalho('Cliente').getAttribute('aria-sort')).toBe('none');
  });

  // ── Paginação ──────────────────────────────────────────────────────────
  it('paginação: última página mostra os 10 últimos', () => {
    clicar(host.querySelector('[aria-label="Última página"]'));

    expect(component['paginaAtual']()).toBe(5);
    expect(coluna('Pedido')).toEqual(Array.from({ length: 10 }, (_, i) => `#${1050 + i}`));
  });

  it('paginação: mudar o filtro volta para a primeira página', () => {
    component['paginaAtual'].set(3);
    component['onBuscaInput']('ana');
    fixture.detectChanges();

    expect(component['paginaAtual']()).toBe(0);
  });

  it('paginação: mudar de página fecha o menu de linha', () => {
    component['toggleMenu'](1000);
    clicar(host.querySelector('[aria-label="Próxima página"]'));
    expect(component['menuAbertoId']()).toBeNull();
  });

  // ── Ordenação ──────────────────────────────────────────────────────────
  it('ordenação: crescente, decrescente e de volta à ordem original, com anúncio', () => {
    const botao = cabecalho('Valor').querySelector('button');
    const valores = () => linhas().map((l) => component['pedidos']().find((p) => l.textContent?.includes(`#${p.id}`))?.valor ?? 0);

    clicar(botao);
    expect(valores()).toEqual([...valores()].sort((a, b) => a - b));
    expect(cabecalho('Valor').getAttribute('aria-sort')).toBe('ascending');
    expect(component['anuncio']()).toBe('Tabela ordenada por Valor (crescente).');

    clicar(botao);
    expect(valores()).toEqual([...valores()].sort((a, b) => b - a));
    expect(cabecalho('Valor').getAttribute('aria-sort')).toBe('descending');

    clicar(botao);
    expect(coluna('Pedido')[0]).toBe('#1000');
    expect(cabecalho('Valor').getAttribute('aria-sort')).toBe('none');
    expect(component['anuncio']()).toBe('Ordenação removida.');
  });

  // ── Seleção e ação em lote ─────────────────────────────────────────────
  it('seleção: marcar e desmarcar uma linha liga e desliga a barra de ação em lote', () => {
    const checkbox = linhas()[0].querySelector('md-checkbox');
    for (const marcado of [true, false]) {
      alternar(checkbox);
      expect([...component['selecionados']()]).toEqual(marcado ? [1000] : []);
      expect(!!host.querySelector('.exemplo-tabela__lote')).toBe(marcado);
    }
  });

  it('seleção: "todos desta página" marca as 10 linhas; tirar uma deixa o estado parcial', () => {
    const todos = cabecalho('Selecionar').querySelector('md-checkbox') as HTMLElement & { indeterminate: boolean };
    alternar(todos);
    expect(component['selecionados']().size).toBe(10);
    expect(host.textContent).toContain('10 pedidos selecionados');

    alternar(linhas()[0].querySelector('md-checkbox'));
    expect(todos.indeterminate).toBe(true);
  });

  it('ação em lote: marcar selecionados como "enviado" atualiza o status e limpa a seleção', () => {
    const alvo = component['pedidos']()[0];
    alternar(linhas()[0].querySelector('md-checkbox'));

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

  it('menu de linha: Enter e Espaço no item também aplicam a ação', () => {
    const itens = linhas()[0].querySelectorAll('md-menu-item');
    itens[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(coluna('Status')[0]).toBe('Entregue');
    itens[2].dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    fixture.detectChanges();
    expect(coluna('Status')[0]).toBe('Cancelado');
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

    expect(linhas().length).toBe(0);
    expect(host.textContent).toContain('Nenhum pedido corresponde à busca');
  });

  // ── Estados carregando/vazio ─────────────────────────────────────────
  it('estado "carregando" avisa na tabela, sem linhas', () => {
    component['simularEstado']('carregando');
    fixture.detectChanges();

    expect(host.querySelector('iu-data-table table')?.getAttribute('aria-busy')).toBe('true');
    expect(host.querySelector('.iu-data-table__loading')?.textContent).toContain('Carregando pedidos…');
    expect(linhas().length).toBe(0);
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
