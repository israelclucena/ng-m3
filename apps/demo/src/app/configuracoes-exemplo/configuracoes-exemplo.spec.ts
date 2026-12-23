import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ConfiguracoesExemploComponent } from './configuracoes-exemplo';

describe('ConfiguracoesExemploComponent', () => {
  let fixture: ComponentFixture<ConfiguracoesExemploComponent>;
  let component: ConfiguracoesExemploComponent;
  let host: HTMLElement;
  let originalMatchMedia: typeof window.matchMedia;
  let storage: Record<string, string>;

  beforeEach(async () => {
    storage = {};
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => storage[key] ?? null);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation((key, value) => {
      storage[key] = value;
    });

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
      imports: [ConfiguracoesExemploComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfiguracoesExemploComponent);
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
    jest.restoreAllMocks();
  });

  it('renderiza os 5 tipos de controlo da biblioteca, sem aviso de alterações não salvas', () => {
    expect(host.querySelectorAll('iu-switch').length).toBe(2);
    expect(host.querySelectorAll('iu-radio').length).toBe(3);
    expect(host.querySelector('iu-select')).toBeTruthy();
    expect(host.querySelector('iu-slider')).toBeTruthy();
    expect(host.querySelector('iu-input')).toBeTruthy();
    expect(host.querySelector('.configuracoes-exemplo__aviso')).toBeFalsy();
  });

  it('carrega os valores padrão quando não há nada salvo no navegador', () => {
    expect(component['model']()).toEqual({
      notificacoesEmail: true,
      notificacoesPush: false,
      tema: 'sistema',
      idioma: 'pt-BR',
      volumeAlertas: 50,
      nomeExibicao: '',
    });
    expect(component['alterado']()).toBe(false);
  });

  it('alterar um campo (via [formField]) mostra o aviso de alterações não salvas', () => {
    component['f'].nomeExibicao().value.set('Israel Lucena');
    fixture.detectChanges();

    expect(component['alterado']()).toBe(true);
    expect(host.querySelector('.configuracoes-exemplo__aviso')).toBeTruthy();
    expect(host.textContent).toContain('alterações não salvas');
  });

  it('salvar persiste no localStorage e apaga o aviso', () => {
    component['f'].notificacoesPush().value.set(true);
    component['f'].volumeAlertas().value.set(80);
    fixture.detectChanges();
    expect(component['alterado']()).toBe(true);

    component['salvar']();
    fixture.detectChanges();

    expect(component['alterado']()).toBe(false);
    expect(host.querySelector('.configuracoes-exemplo__aviso')).toBeFalsy();
    expect(JSON.parse(storage['ngm3-exemplo-configuracoes'])).toEqual(
      expect.objectContaining({ notificacoesPush: true, volumeAlertas: 80 }),
    );
    expect(component['statusAnuncio']()).toContain('salvas');
  });

  it('descartar volta o rascunho ao último estado salvo', () => {
    component['f'].nomeExibicao().value.set('Rascunho perdido');
    fixture.detectChanges();
    expect(component['alterado']()).toBe(true);

    component['descartar']();
    fixture.detectChanges();

    expect(component['model']().nomeExibicao).toBe('');
    expect(component['alterado']()).toBe(false);
    expect(component['statusAnuncio']()).toContain('descartadas');
  });

  it('voltar ao padrão carrega os valores padrão no rascunho sem persistir sozinho', () => {
    component['f'].nomeExibicao().value.set('Nome salvo');
    component['salvar']();
    component['f'].tema().value.set('escuro');
    fixture.detectChanges();
    expect(component['alterado']()).toBe(true);

    component['voltarPadrao']();
    fixture.detectChanges();

    expect(component['model']().tema).toBe('sistema');
    expect(component['model']().nomeExibicao).toBe('');
    // o padrão difere do que estava salvo (nomeExibicao='Nome salvo') — ainda é uma alteração pendente
    expect(component['alterado']()).toBe(true);
    expect(JSON.parse(storage['ngm3-exemplo-configuracoes']).nomeExibicao).toBe('Nome salvo');

    component['salvar']();
    expect(JSON.parse(storage['ngm3-exemplo-configuracoes']).nomeExibicao).toBe('');
  });

  it('carrega o estado salvo anteriormente no navegador ao criar a página de novo', async () => {
    storage['ngm3-exemplo-configuracoes'] = JSON.stringify({
      notificacoesEmail: false,
      notificacoesPush: true,
      tema: 'escuro',
      idioma: 'en',
      volumeAlertas: 10,
      nomeExibicao: 'Israel',
    });

    const outroFixture = TestBed.createComponent(ConfiguracoesExemploComponent);
    const outroComponent = outroFixture.componentInstance;
    outroFixture.detectChanges();

    expect(outroComponent['model']()).toEqual({
      notificacoesEmail: false,
      notificacoesPush: true,
      tema: 'escuro',
      idioma: 'en',
      volumeAlertas: 10,
      nomeExibicao: 'Israel',
    });
    expect(outroComponent['alterado']()).toBe(false);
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
