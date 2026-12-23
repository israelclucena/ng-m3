import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ListaExemploComponent } from './lista-exemplo';

describe('ListaExemploComponent', () => {
  let fixture: ComponentFixture<ListaExemploComponent>;
  let component: ListaExemploComponent;
  let host: HTMLElement;
  let originalMatchMedia: typeof window.matchMedia;

  beforeEach(async () => {
    // jsdom não implementa matchMedia; ThemeService (injetado pela página)
    // chama no construtor — mesmo mock de cadastro-exemplo.spec.ts.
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
      imports: [ListaExemploComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ListaExemploComponent);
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

  it('estado inicial é "dados": mostra busca, chips e os 8 itens', () => {
    expect(component['estado']()).toBe('dados');
    expect(host.querySelector('iu-input')).toBeTruthy();
    expect(host.querySelector('iu-chip-set')).toBeTruthy();
    expect(host.querySelectorAll('iu-list-item').length).toBe(8);
  });

  it('busca filtra por título (só 1 item bate com "contraste")', () => {
    component['busca'].set('contraste');
    fixture.detectChanges();

    expect(component['itensFiltrados']().length).toBe(1);
    expect(host.querySelectorAll('iu-list-item').length).toBe(1);
    expect(component['anuncioResultado']()).toContain('1 item encontrado');
    expect(component['anuncioResultado']()).toContain('contraste');
  });

  it('busca filtra por responsável e ignora acento/caixa', () => {
    component['busca'].set('ANA SOUZA');
    fixture.detectChanges();

    expect(component['itensFiltrados']().length).toBe(3);
  });

  it('busca sem resultado mostra mensagem (sem lista) e anuncia "Nenhum item"', () => {
    component['busca'].set('zzz-inexistente');
    fixture.detectChanges();

    expect(component['itensFiltrados']().length).toBe(0);
    expect(host.querySelector('iu-list')).toBeFalsy();
    expect(host.querySelector('.lista-exemplo__sem-resultado')).toBeTruthy();
    expect(component['anuncioResultado']()).toContain('Nenhum item encontrado');
  });

  it('chip de categoria filtra a lista (Design = 2 itens)', () => {
    component['onCategoriaChange']({
      item: { label: 'Design', variant: 'filter' },
      index: 0,
      selected: true,
    });
    fixture.detectChanges();

    expect(component['categoriasSelecionadas']()).toEqual(['Design']);
    expect(component['itensFiltrados']().length).toBe(2);
    expect(component['itensFiltrados']().every((t) => t.categoria === 'Design')).toBe(true);
  });

  it('busca + chip combinados restringem ainda mais', () => {
    component['onCategoriaChange']({
      item: { label: 'Frontend', variant: 'filter' },
      index: 0,
      selected: true,
    });
    component['busca'].set('paginação');
    fixture.detectChanges();

    expect(component['itensFiltrados']().length).toBe(1);
    expect(component['itensFiltrados']()[0].titulo).toContain('paginação');
  });

  it('desmarcar o chip remove o filtro de categoria', () => {
    component['onCategoriaChange']({
      item: { label: 'Testes', variant: 'filter' },
      index: 0,
      selected: true,
    });
    expect(component['categoriasSelecionadas']()).toEqual(['Testes']);

    component['onCategoriaChange']({
      item: { label: 'Testes', variant: 'filter' },
      index: 0,
      selected: false,
    });
    expect(component['categoriasSelecionadas']()).toEqual([]);
  });

  it('anuncioResultado fica vazio fora do estado "dados"', () => {
    component['simularEstado']('carregando');
    fixture.detectChanges();
    expect(component['anuncioResultado']()).toBe('');
  });

  it('estado "carregando" mostra status com iu-progress, sem a lista', () => {
    component['simularEstado']('carregando');
    fixture.detectChanges();

    expect(host.querySelector('[role="status"]')).toBeTruthy();
    expect(host.querySelector('iu-progress')).toBeTruthy();
    expect(host.querySelector('iu-list')).toBeFalsy();
  });

  it('estado "vazio" mostra iu-empty-state com orientação', () => {
    component['simularEstado']('vazio');
    fixture.detectChanges();

    const emptyState = host.querySelector('iu-empty-state');
    expect(emptyState).toBeTruthy();
    expect(host.textContent).toContain('Nenhuma tarefa por aqui');
    expect(host.textContent).toContain('Ainda não há tarefas cadastradas');
  });

  it('estado "erro" mostra iu-empty-state com "Tentar de novo", que volta para "dados"', async () => {
    component['simularEstado']('erro');
    fixture.detectChanges();

    expect(host.textContent).toContain('Não foi possível carregar a lista');
    const botao = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Tentar de novo'),
    );
    expect(botao).toBeTruthy();

    const promessa = component['tentarNovamente']();
    fixture.detectChanges();
    expect(component['estado']()).toBe('carregando');

    await promessa;
    fixture.detectChanges();
    expect(component['estado']()).toBe('dados');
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
