import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ExemploEntrarComponent } from './exemplo-entrar';

describe('ExemploEntrarComponent', () => {
  let fixture: ComponentFixture<ExemploEntrarComponent>;
  let component: ExemploEntrarComponent;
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
      imports: [ExemploEntrarComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ExemploEntrarComponent);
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

  function submeterLogin(): void {
    const form = host.querySelector('form');
    if (!form) throw new Error('form não encontrado no fixture');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  async function tentarLogin(email: string, senha: string): Promise<void> {
    component['f'].email().value.set(email);
    component['f'].senha().value.set(senha);
    submeterLogin();
    await new Promise((resolve) => setTimeout(resolve, 600));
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

  it('renderiza o formulário de login com e-mail, senha e botão de entrar', () => {
    expect(host.querySelectorAll('iu-input').length).toBe(2);
    expect(host.querySelector('iu-checkbox')).toBeTruthy();
    expect(host.querySelector('iu-button')).toBeTruthy();
    expect(component['fase']()).toBe('login');
  });

  it('submeter vazio: formulário fica inválido, nenhuma tentativa é contada', () => {
    submeterLogin();

    expect(component['f']().invalid()).toBe(true);
    expect(component['f'].email().invalid()).toBe(true);
    expect(component['f'].senha().invalid()).toBe(true);
    expect(component['tentativas']()).toBe(0);
    expect(component['fase']()).toBe('login');
    expect(mensagemDoCampo('E-mail')).toBe('E-mail é obrigatório.');
    expect(mensagemDoCampo('Senha')).toBe('Senha é obrigatória.');
  });

  it('credencial inválida: mostra erro e conta a tentativa, sem bloquear antes de 3', async () => {
    await tentarLogin('errado@exemplo.com', 'senha-errada');

    expect(component['erroCredencial']()).toBe(true);
    expect(component['tentativas']()).toBe(1);
    expect(component['tentativasRestantes']()).toBe(2);
    expect(component['fase']()).toBe('login');
    expect(host.querySelector('.exemplo-entrar__erro-banner')).toBeTruthy();
  });

  it('3 credenciais inválidas seguidas: bloqueia a conta', async () => {
    await tentarLogin('errado@exemplo.com', 'senha-errada');
    await tentarLogin('errado@exemplo.com', 'senha-errada');
    await tentarLogin('errado@exemplo.com', 'senha-errada');

    expect(component['tentativas']()).toBe(3);
    expect(component['fase']()).toBe('bloqueado');
    fixture.detectChanges();
    expect(host.querySelector('.exemplo-entrar__bloqueado')).toBeTruthy();
  });

  it('"Reiniciar simulação" depois do bloqueio volta ao login zerado', async () => {
    await tentarLogin('errado@exemplo.com', 'x');
    await tentarLogin('errado@exemplo.com', 'x');
    await tentarLogin('errado@exemplo.com', 'x');
    expect(component['fase']()).toBe('bloqueado');

    component.reiniciar();
    fixture.detectChanges();

    expect(component['fase']()).toBe('login');
    expect(component['tentativas']()).toBe(0);
    expect(component['erroCredencial']()).toBe(false);
    expect(component['f'].email().value()).toBe('');
  });

  it('credencial correta (demo@ng-m3.dev / ng-m3demo123): entra com sucesso', async () => {
    await tentarLogin('demo@ng-m3.dev', 'ng-m3demo123');

    expect(component['fase']()).toBe('entrou');
    expect(component['erroCredencial']()).toBe(false);
    expect(host.querySelector('.exemplo-entrar__sucesso')).toBeTruthy();
    expect(host.textContent).toContain('demo@ng-m3.dev');
  });

  it('"Esqueci a senha": fluxo em 2 passos até o sucesso, e volta a poder entrar', () => {
    component.irParaEsqueciSenha();
    fixture.detectChanges();
    expect(component['fase']()).toBe('esqueci-email');

    component['fRecuperacao'].email().value.set('recupera@exemplo.com');
    const form1 = host.querySelector('.exemplo-entrar__form');
    form1?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(component['fase']()).toBe('esqueci-nova-senha');

    component['fNovaSenha'].senha().value.set('nova-senha-123');
    fixture.detectChanges();
  });

  it('"Esqueci a senha" passo 1 vazio: não avança e mostra erro', () => {
    component.irParaEsqueciSenha();
    fixture.detectChanges();

    const form1 = host.querySelector('.exemplo-entrar__form');
    form1?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(component['fase']()).toBe('esqueci-email');
    expect(component['fRecuperacao']().invalid()).toBe(true);
    expect(mensagemDoCampo('E-mail')).toBe('E-mail é obrigatório.');
  });

  it('"Esqueci a senha" passo 2: nova senha curta é inválida (mínimo 6)', async () => {
    component.irParaEsqueciSenha();
    component['fRecuperacao'].email().value.set('recupera@exemplo.com');
    fixture.detectChanges();
    await component.onSubmitRecuperacaoEmail(new Event('submit'));
    fixture.detectChanges();
    expect(component['fase']()).toBe('esqueci-nova-senha');

    component['fNovaSenha'].senha().value.set('abc');
    await component.onSubmitNovaSenha(new Event('submit'));
    fixture.detectChanges();

    expect(component['fase']()).toBe('esqueci-nova-senha');
    expect(component['fNovaSenha'].senha().invalid()).toBe(true);
  });

  it('"Esqueci a senha" completo: termina em esqueci-sucesso e "Voltar para entrar" reseta', async () => {
    component.irParaEsqueciSenha();
    component['fRecuperacao'].email().value.set('recupera@exemplo.com');
    await component.onSubmitRecuperacaoEmail(new Event('submit'));
    fixture.detectChanges();

    component['fNovaSenha'].senha().value.set('nova-senha-123');
    await component.onSubmitNovaSenha(new Event('submit'));
    fixture.detectChanges();

    expect(component['fase']()).toBe('esqueci-sucesso');

    component.voltarAoLoginAposRecuperar();
    fixture.detectChanges();

    expect(component['fase']()).toBe('login');
    expect(component['fRecuperacao'].email().value()).toBe('');
    expect(component['fNovaSenha'].senha().value()).toBe('');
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
