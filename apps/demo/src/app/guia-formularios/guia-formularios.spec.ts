import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GuiaFormulariosComponent } from './guia-formularios';
import { GUIA_FORMULARIOS_CODIGO } from './guia-formularios-codigo.generated';

const EXEMPLOS = join(__dirname, 'exemplos');

describe('GuiaFormulariosComponent', () => {
  let fixture: ComponentFixture<GuiaFormulariosComponent>;
  let host: HTMLElement;
  let originalMatchMedia: typeof window.matchMedia;

  beforeEach(() => {
    // jsdom não implementa matchMedia, que o ThemeService usa.
    originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: () => ({ matches: false, addEventListener: () => undefined }),
    });
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(GuiaFormulariosComponent);
    host = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: originalMatchMedia });
  });

  const estado = (id: string) =>
    ['valor', 'invalido', 'tocado', 'desabilitado'].map(
      (nome) => host.querySelector(`#${id} [data-estado=${nome}]`)?.textContent,
    );
  const clicar = (id: string, rotulo: string) => {
    const botao = Array.from(host.querySelectorAll<HTMLElement>(`#${id} .controle__acoes iu-button > *`)).find(
      (b) => b.textContent?.trim() === rotulo,
    );
    if (!botao) throw new Error(`botão "${rotulo}" não encontrado em #${id}`);
    botao.click();
    fixture.detectChanges();
  };

  it('o código mostrado é, letra por letra, o dos exemplos que a página executa', () => {
    const arquivos = readdirSync(EXEMPLOS).sort();
    expect(Object.keys(GUIA_FORMULARIOS_CODIGO)).toEqual(arquivos.map((a) => a.replace('.ts', '')));
    for (const [nome, codigo] of Object.entries(GUIA_FORMULARIOS_CODIGO)) {
      expect(codigo).toBe(readFileSync(join(EXEMPLOS, `${nome}.ts`), 'utf8'));
    }
  });

  it('cada link do índice aponta para uma seção que existe', () => {
    const links = Array.from(host.querySelectorAll('nav a')).map((a) => a.getAttribute('href')?.split('#')[1]);
    expect(links.length).toBe(8);
    for (const id of links) expect(host.querySelector(`#${id}`)).toBeTruthy();
  });

  it.each([
    ['campo-de-texto', '""'],
    ['selecao', '""'],
    ['caixa-de-marcar', 'false'],
    ['chave', 'false'],
    ['opcao', '""'],
    ['controle-deslizante', '0'],
  ])('%s: validar, desabilitar e recomeçar mudam o estado do campo', (id, inicial) => {
    expect(estado(id)).toEqual([inicial, 'true', 'false', 'false']);
    clicar(id, 'Validar');
    expect(estado(id)).toEqual([inicial, 'true', 'true', 'false']);
    clicar(id, 'Desabilitar');
    expect(estado(id)).toEqual([inicial, 'false', 'false', 'true']);
    clicar(id, 'Recomeçar');
    expect(estado(id)).toEqual([inicial, 'true', 'false', 'false']);
  });
});
