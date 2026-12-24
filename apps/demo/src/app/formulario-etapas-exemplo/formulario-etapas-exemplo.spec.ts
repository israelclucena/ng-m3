import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormularioEtapasExemploComponent } from './formulario-etapas-exemplo';

describe('FormularioEtapasExemploComponent', () => {
  let fixture: ComponentFixture<FormularioEtapasExemploComponent>;
  let component: FormularioEtapasExemploComponent;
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
      imports: [FormularioEtapasExemploComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(FormularioEtapasExemploComponent);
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

  /** Mensagem que o campo mostra na tela, lida do elemento do Material. */
  function mensagemDoCampo(rotulo: string): string {
    const campos = host.querySelectorAll<HTMLElement & { label: string; errorText: string }>(
      'md-outlined-text-field, md-outlined-select',
    );
    const campo = Array.from(campos).find((c) => c.label === rotulo);
    if (!campo) throw new Error(`campo "${rotulo}" não encontrado`);
    return campo.errorText;
  }

  it('renderiza a etapa 1 (dados pessoais) com o indicador de 3 etapas, sem a tela de sucesso', () => {
    expect(component['etapaAtual']()).toBe(0);
    expect(host.querySelectorAll('iu-input').length).toBe(2);
    expect(host.querySelector('iu-stepper')).toBeTruthy();
    expect(component['etapas'].length).toBe(3);
    expect(host.querySelector('.formulario-etapas-exemplo__sucesso')).toBeFalsy();
  });

  it('avançar com a etapa 1 vazia: não avança, marca os campos como inválidos/touched', () => {
    submeter();

    expect(component['etapaAtual']()).toBe(0);
    expect(component['f'].nome().invalid()).toBe(true);
    expect(component['f'].email().invalid()).toBe(true);
    expect(mensagemDoCampo('Nome completo')).toContain('obrigatório');
  });

  it('nome com 1 caractere viola minLength; email sem @ viola formato — segura na etapa 1', () => {
    component['f'].nome().value.set('A');
    component['f'].email().value.set('sem-arroba');
    submeter();

    expect(component['etapaAtual']()).toBe(0);
    expect(component['f'].nome().invalid()).toBe(true);
    expect(component['f'].email().invalid()).toBe(true);
  });

  it('etapa 1 válida avança pra etapa 2 (endereço) preservando os dados digitados', () => {
    component['f'].nome().value.set('Israel Lucena');
    component['f'].email().value.set('israel@exemplo.com');
    submeter();

    expect(component['etapaAtual']()).toBe(1);
    expect(component['f'].nome().value()).toBe('Israel Lucena');
    expect(component['f'].email().value()).toBe('israel@exemplo.com');
  });

  it('avançar com a etapa 2 vazia: não avança (cidade/estado obrigatórios)', () => {
    component['f'].nome().value.set('Israel Lucena');
    component['f'].email().value.set('israel@exemplo.com');
    submeter();
    expect(component['etapaAtual']()).toBe(1);

    submeter();

    expect(component['etapaAtual']()).toBe(1);
    expect(component['f'].cidade().invalid()).toBe(true);
    expect(component['f'].estado().invalid()).toBe(true);
  });

  it('voltar da etapa 2 pra 1 preserva o que foi digitado nas duas etapas', () => {
    component['f'].nome().value.set('Israel Lucena');
    component['f'].email().value.set('israel@exemplo.com');
    submeter();
    component['f'].cidade().value.set('Lisboa');
    component['f'].estado().value.set('SP');

    component.voltar();
    fixture.detectChanges();

    expect(component['etapaAtual']()).toBe(0);
    expect(component['f'].nome().value()).toBe('Israel Lucena');
    expect(component['f'].email().value()).toBe('israel@exemplo.com');
    expect(component['f'].cidade().value()).toBe('Lisboa');
    expect(component['f'].estado().value()).toBe('SP');
  });

  it('preencher as 2 etapas chega na revisão (etapa 3) com os dados certos e sem enviar ainda', () => {
    component['f'].nome().value.set('Israel Lucena');
    component['f'].email().value.set('israel@exemplo.com');
    submeter();
    component['f'].cidade().value.set('Lisboa');
    component['f'].estado().value.set('SP');
    submeter();

    expect(component['etapaAtual']()).toBe(2);
    expect(component['sucesso']()).toBe(false);
    expect(host.textContent).toContain('Israel Lucena');
    expect(host.textContent).toContain('São Paulo');
  });

  async function preencherEChegarNaRevisao(): Promise<void> {
    component['f'].nome().value.set('Israel Lucena');
    component['f'].email().value.set('israel@exemplo.com');
    submeter();
    component['f'].cidade().value.set('Lisboa');
    component['f'].estado().value.set('SP');
    submeter();
    fixture.detectChanges();
  }

  it('envio simulado com resultado "sucesso": mostra carregando e depois a tela de sucesso', async () => {
    await preencherEChegarNaRevisao();
    expect(component['simularResultado']()).toBe('sucesso');

    submeter();
    expect(component['enviando']()).toBe(true); // estado de envio visível antes do await resolver

    await new Promise((resolve) => setTimeout(resolve, 700));
    fixture.detectChanges();

    expect(component['enviando']()).toBe(false);
    expect(component['sucesso']()).toBe(true);
    expect(host.querySelector('.formulario-etapas-exemplo__sucesso')).toBeTruthy();
  });

  it('envio simulado com resultado "erro": mostra o alerta de erro e deixa tentar de novo', async () => {
    await preencherEChegarNaRevisao();
    component['atualizarSimulacao']('erro');
    fixture.detectChanges();

    submeter();
    await new Promise((resolve) => setTimeout(resolve, 700));
    fixture.detectChanges();

    expect(component['sucesso']()).toBe(false);
    expect(component['erroEnvio']()).toBe(true);
    const alerta = host.querySelector('[role="alert"]');
    expect(alerta?.textContent).toContain('Não foi possível enviar');

    // tentar de novo com sucesso agora
    component['atualizarSimulacao']('sucesso');
    submeter();
    await new Promise((resolve) => setTimeout(resolve, 700));
    fixture.detectChanges();

    expect(component['sucesso']()).toBe(true);
    expect(component['erroEnvio']()).toBe(false);
  });

  it('anuncia a etapa atual (aria-live) ao avançar e ao voltar', () => {
    const anuncio = () => host.querySelector('iu-stepper [aria-live]')?.textContent?.trim();

    component['f'].nome().value.set('Israel Lucena');
    component['f'].email().value.set('israel@exemplo.com');
    submeter();
    expect(anuncio()).toBe('Etapa 2 de 3: Endereço');

    component.voltar();
    fixture.detectChanges();
    expect(anuncio()).toBe('Etapa 1 de 3: Dados pessoais');
  });

  it('enquanto envia, o indicador de etapas fica desabilitado', async () => {
    await preencherEChegarNaRevisao();
    submeter();

    const botoes = Array.from(host.querySelectorAll<HTMLButtonElement>('.iu-stepper__step'));
    expect(botoes.map((b) => b.disabled)).toEqual([true, true, true]);
  });

  it('"Preencher novamente" após sucesso volta à etapa 1, vazia e sem touched', async () => {
    await preencherEChegarNaRevisao();
    submeter();
    await new Promise((resolve) => setTimeout(resolve, 700));
    fixture.detectChanges();
    expect(component['sucesso']()).toBe(true);

    component.reiniciar();
    fixture.detectChanges();

    expect(component['sucesso']()).toBe(false);
    expect(component['etapaAtual']()).toBe(0);
    expect(component['f'].nome().value()).toBe('');
    expect(component['f'].cidade().value()).toBe('');
    expect(mensagemDoCampo('Nome completo')).toBe('');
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
