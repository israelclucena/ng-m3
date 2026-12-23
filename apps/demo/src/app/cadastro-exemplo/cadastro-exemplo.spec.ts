import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CadastroExemploComponent } from './cadastro-exemplo';

describe('CadastroExemploComponent', () => {
  let fixture: ComponentFixture<CadastroExemploComponent>;
  let component: CadastroExemploComponent;
  let host: HTMLElement;
  let originalMatchMedia: typeof window.matchMedia;

  beforeEach(async () => {
    // jsdom não implementa matchMedia; ThemeService (injetado pela página)
    // chama no construtor — mesmo mock de theme-guide.spec.ts.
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
      imports: [CadastroExemploComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CadastroExemploComponent);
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

  function submeter(): void {
    const form = host.querySelector('form');
    if (!form) throw new Error('form não encontrado no fixture');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  it('renderiza o formulário com os 4 tipos de campo + botões, sem a tela de sucesso', () => {
    expect(host.querySelectorAll('iu-input').length).toBe(2);
    expect(host.querySelector('iu-select')).toBeTruthy();
    expect(host.querySelector('iu-chip-set')).toBeTruthy();
    expect(host.querySelector('iu-checkbox')).toBeTruthy();
    expect(host.querySelectorAll('iu-button').length).toBe(2);
    expect(host.querySelector('.cadastro-exemplo__sucesso')).toBeFalsy();
  });

  it('submeter vazio: formulário fica inválido e nenhum campo obrigatório passa', () => {
    submeter();

    expect(component['f']().invalid()).toBe(true);
    expect(component['f'].nome().invalid()).toBe(true);
    expect(component['f'].email().invalid()).toBe(true);
    expect(component['f'].perfil().invalid()).toBe(true);
    expect(component['f'].aceitoTermos().invalid()).toBe(true);
    expect(component['sucesso']()).toBe(false);
  });

  it('submeter vazio marca os campos como touched (mensagens de erro ficam visíveis)', () => {
    submeter();

    expect(component['showError'](component['f'].nome)).toBe(true);
    expect(component['showError'](component['f'].email)).toBe(true);
    expect(component['showError'](component['f'].perfil)).toBe(true);
    expect(component['showError'](component['f'].aceitoTermos)).toBe(true);
    expect(component['firstError'](component['f'].nome)).toContain('obrigatório');
    expect(component['firstError'](component['f'].aceitoTermos)).toContain('aceitar os termos');
  });

  it('nome com 1 caractere viola minLength; email sem @ viola formato', () => {
    component['f'].nome().value.set('A');
    component['f'].email().value.set('sem-arroba');
    submeter();

    expect(component['f'].nome().invalid()).toBe(true);
    expect(component['f'].email().invalid()).toBe(true);
  });

  it('preencher todos os campos obrigatórios + aceitar termos: envia e mostra sucesso (sem rede)', async () => {
    component['f'].nome().value.set('Israel Lucena');
    component['f'].email().value.set('israel@exemplo.com');
    component['f'].perfil().value.set('frontend');
    component['f'].aceitoTermos().value.set(true);
    fixture.detectChanges();

    expect(component['f']().valid()).toBe(true);

    submeter();
    expect(component['enviando']()).toBe(true); // estado de envio visível antes do await resolver

    await new Promise((resolve) => setTimeout(resolve, 700));
    fixture.detectChanges();

    expect(component['enviando']()).toBe(false);
    expect(component['sucesso']()).toBe(true);
    expect(host.querySelector('.cadastro-exemplo__sucesso')).toBeTruthy();
    expect(host.textContent).toContain('Israel Lucena');
  });

  it('chips de interesse (opcionais): alternam seleção sem afetar a validade do formulário', () => {
    expect(component['interessesSelecionados']()).toEqual([]);

    component['onInteresseChange']({
      item: { label: 'Acessibilidade', variant: 'filter' },
      index: 0,
      selected: true,
    });
    expect(component['interessesSelecionados']()).toEqual(['Acessibilidade']);

    component['onInteresseChange']({
      item: { label: 'Acessibilidade', variant: 'filter' },
      index: 0,
      selected: false,
    });
    expect(component['interessesSelecionados']()).toEqual([]);
  });

  it('"Preencher novamente" após sucesso volta ao formulário vazio e sem touched', async () => {
    component['f'].nome().value.set('Israel');
    component['f'].email().value.set('israel@exemplo.com');
    component['f'].perfil().value.set('design');
    component['f'].aceitoTermos().value.set(true);
    submeter();
    await new Promise((resolve) => setTimeout(resolve, 700));
    fixture.detectChanges();
    expect(component['sucesso']()).toBe(true);

    component.reiniciar();
    fixture.detectChanges();

    expect(component['sucesso']()).toBe(false);
    expect(component['f'].nome().value()).toBe('');
    expect(component['f'].aceitoTermos().value()).toBe(false);
    expect(component['tentouEnviar']()).toBe(false);
    expect(component['showError'](component['f'].nome)).toBe(false);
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
