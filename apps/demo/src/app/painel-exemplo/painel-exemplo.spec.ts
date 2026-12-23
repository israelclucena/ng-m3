import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PainelExemploComponent } from './painel-exemplo';

describe('PainelExemploComponent', () => {
  let fixture: ComponentFixture<PainelExemploComponent>;
  let component: PainelExemploComponent;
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
      imports: [PainelExemploComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PainelExemploComponent);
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

  it('estado inicial: seção "painel", aba "Visão geral", nav lateral + 3 cartões + lista de pedidos', () => {
    expect(component['secaoAtiva']()).toBe('painel');
    expect(component['tabAtiva']()).toBe(0);
    expect(host.querySelector('iu-nav-rail')).toBeTruthy();
    expect(host.querySelector('iu-tabs')).toBeTruthy();
    expect(host.querySelectorAll('iu-card').length).toBe(3);
    expect(host.querySelectorAll('iu-list-item').length).toBe(5);
    expect(host.textContent).toContain('Últimos pedidos');
  });

  it('barra inferior tem 3 itens e marca "Painel" com aria-current=page', () => {
    const botoes = Array.from(host.querySelectorAll('.painel-exemplo__bottombar-item'));
    expect(botoes.length).toBe(3);

    const ativo = botoes.find((b) => b.getAttribute('aria-current') === 'page');
    expect(ativo?.textContent).toContain('Painel');

    const inativos = botoes.filter((b) => b !== ativo);
    expect(inativos.every((b) => b.getAttribute('aria-current') === null)).toBe(true);
  });

  it('selecionar outra seção pela navegação lateral troca o conteúdo pro mock "Em construção"', () => {
    component['onNavegar']({
      item: { id: 'relatorios', route: 'relatorios', label: 'Relatórios', icon: 'bar_chart' },
      route: 'relatorios',
      level: 1,
    });
    fixture.detectChanges();

    expect(component['secaoAtiva']()).toBe('relatorios');
    expect(host.querySelector('iu-tabs')).toBeFalsy();
    expect(host.querySelector('iu-empty-state')).toBeTruthy();
    expect(host.textContent).toContain('Em construção');
    expect(component['anuncioSecao']()).toContain('Relatórios');
  });

  it('selecionar a mesma seção pela barra inferior move o aria-current de botão', () => {
    component['selecionarSecao']('configuracoes');
    fixture.detectChanges();

    const botoes = Array.from(host.querySelectorAll('.painel-exemplo__bottombar-item'));
    const ativo = botoes.find((b) => b.getAttribute('aria-current') === 'page');
    expect(ativo?.textContent).toContain('Configurações');
  });

  it('aba "Atividade" troca os 3 cartões + lista de pedidos pela lista de atividade recente', () => {
    component['onTabChange'](1);
    fixture.detectChanges();

    // Escopado a `.painel-exemplo__conteudo`: o box de código embaixo mostra
    // o template-fonte inteiro (os 2 ramos do @if) como texto, então contém
    // "Últimos pedidos" sempre — isso não é o conteúdo renderizado da aba.
    const conteudo = host.querySelector('.painel-exemplo__conteudo') as HTMLElement;
    expect(component['tabAtiva']()).toBe(1);
    expect(conteudo.querySelectorAll('iu-card').length).toBe(0);
    expect(conteudo.textContent).toContain('Atividade recente');
    expect(conteudo.querySelectorAll('iu-list-item').length).toBe(5);
    expect(conteudo.textContent).not.toContain('Últimos pedidos');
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

  it('trendIcon mapeia cada direção pro ícone material certo', () => {
    expect(component.trendIcon('up')).toBe('trending_up');
    expect(component.trendIcon('down')).toBe('trending_down');
    expect(component.trendIcon('neutral')).toBe('trending_flat');
  });
});
