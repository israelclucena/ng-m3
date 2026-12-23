import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Component } from '@angular/core';
import { GlobalSearchComponent } from './global-search';
import { appRoutes } from '../app.routes';

@Component({ selector: 'app-fake-page', template: '<div id="button" tabindex="-1">Button</div>' })
class FakePageComponent {}

function pressKey(key: string, target: HTMLElement): void {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
}

function campoBusca(compiled: HTMLElement): HTMLInputElement {
  const el = compiled.querySelector<HTMLInputElement>('.busca-global__campo');
  if (!el) throw new Error('campo de busca global não encontrado');
  return el;
}

function digitar(compiled: HTMLElement, valor: string): HTMLInputElement {
  const input = campoBusca(compiled);
  input.value = valor;
  input.dispatchEvent(new Event('input'));
  return input;
}

describe('GlobalSearchComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GlobalSearchComponent],
      providers: [provideRouter([...appRoutes, { path: 'showcase', component: FakePageComponent }])],
    }).compileComponents();
  });

  it('não mostra resultados sem busca', () => {
    const fixture = TestBed.createComponent(GlobalSearchComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.busca-global__lista')).toBeNull();
  });

  it('digitar filtra por nome (componente)', () => {
    const fixture = TestBed.createComponent(GlobalSearchComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    digitar(compiled, 'button');
    fixture.detectChanges();

    const labels = Array.from(compiled.querySelectorAll('.busca-global__item-label')).map((el) => el.textContent);
    expect(labels).toContain('Button');
  });

  it('digitar filtra por palavra-chave pt-BR (botão → Button)', () => {
    const fixture = TestBed.createComponent(GlobalSearchComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    digitar(compiled, 'botão');
    fixture.detectChanges();

    const labels = Array.from(compiled.querySelectorAll('.busca-global__item-label')).map((el) => el.textContent);
    expect(labels).toContain('Button');
  });

  it('digitar filtra páginas de exemplo por palavra-chave (form → cadastro e formulário em etapas)', () => {
    const fixture = TestBed.createComponent(GlobalSearchComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    digitar(compiled, 'form');
    fixture.detectChanges();

    const labels = Array.from(compiled.querySelectorAll('.busca-global__item-label')).map((el) => el.textContent);
    expect(labels).toContain('Exemplo: cadastro');
    expect(labels).toContain('Exemplo: formulário em etapas');
  });

  it('sem resultado mostra sugestão', () => {
    const fixture = TestBed.createComponent(GlobalSearchComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    digitar(compiled, 'zzzznada');
    fixture.detectChanges();

    const contagem = compiled.querySelector('.busca-global__contagem');
    expect(contagem?.textContent).toContain('Nenhum resultado');
    expect(contagem?.textContent).toContain('Tente:');
  });

  it('seta pra baixo move o item ativo e Enter navega pra rota escolhida', async () => {
    const fixture = TestBed.createComponent(GlobalSearchComponent);
    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigateByUrl');
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    digitar(compiled, 'exemplo');
    fixture.detectChanges();
    const instance = fixture.componentInstance;
    expect(instance.resultados().length).toBeGreaterThan(1);

    pressKey('ArrowDown', campoBusca(compiled));
    expect(instance.activeIndex()).toBe(1);
    const alvoEsperado = instance.resultados()[1].routePath;

    pressKey('Enter', campoBusca(compiled));
    fixture.detectChanges();

    expect(navigateSpy).toHaveBeenCalledWith(alvoEsperado);
    expect(instance.query()).toBe('');
    expect(instance.aberto()).toBe(false);
  });

  it('Esc fecha a lista de resultados sem apagar o texto digitado', () => {
    const fixture = TestBed.createComponent(GlobalSearchComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    digitar(compiled, 'button');
    fixture.detectChanges();
    expect(compiled.querySelector('.busca-global__lista')).not.toBeNull();

    pressKey('Escape', campoBusca(compiled));
    fixture.detectChanges();

    expect(compiled.querySelector('.busca-global__lista')).toBeNull();
    expect(fixture.componentInstance.query()).toBe('button');
  });

  it('"/" foca o campo quando o foco está em outro lugar (ex.: body)', () => {
    const fixture = TestBed.createComponent(GlobalSearchComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const focusSpy = jest.spyOn(campoBusca(compiled), 'focus');

    pressKey('/', document.body);

    expect(focusSpy).toHaveBeenCalled();
  });

  it('"/" NÃO rouba o foco quando já se está digitando num outro campo', () => {
    const fixture = TestBed.createComponent(GlobalSearchComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const focusSpy = jest.spyOn(campoBusca(compiled), 'focus');

    const outroInput = document.createElement('input');
    document.body.appendChild(outroInput);
    pressKey('/', outroInput);

    expect(focusSpy).not.toHaveBeenCalled();
    outroInput.remove();
  });

  it('aria-live da contagem anuncia a quantidade de resultados', () => {
    const fixture = TestBed.createComponent(GlobalSearchComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    digitar(compiled, 'tema');
    fixture.detectChanges();

    const contagem = compiled.querySelector('.busca-global__contagem[aria-live="polite"]');
    expect(contagem?.textContent).toMatch(/resultados? para/);
  });
});
