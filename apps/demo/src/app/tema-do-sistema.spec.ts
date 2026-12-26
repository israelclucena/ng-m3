import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeComponent } from './home/home';
import { ReadmeShowcaseComponent } from './readme-showcase/readme-showcase';
import { ShowcaseComponent } from './showcase/showcase';

describe.each([
  ['início', HomeComponent],
  ['vitrine', ShowcaseComponent],
  ['página do README', ReadmeShowcaseComponent],
])('tema: %s', (_, pagina) => {
  const original = window.matchMedia;
  const escuro = () => document.documentElement.classList.contains('dark-theme');

  const abrir = async (sistemaEscuro: boolean) => {
    window.matchMedia = (() => ({ matches: sistemaEscuro, addEventListener: () => undefined })) as never;
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent<HomeComponent | ShowcaseComponent | ReadmeShowcaseComponent>(pagina);
    await fixture.whenStable();
    return fixture;
  };

  afterEach(() => {
    window.matchMedia = original;
    localStorage.clear();
    document.documentElement.classList.remove('dark-theme');
  });

  it.each([true, false])('segue o sistema (escuro: %s) e o botão troca', async (sistemaEscuro) => {
    const fixture = await abrir(sistemaEscuro);
    expect(escuro()).toBe(sistemaEscuro);

    const botao = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')].find((b) =>
      /claro|escuro/i.test(b.textContent ?? ''),
    );
    botao?.click();
    await fixture.whenStable();
    expect(escuro()).toBe(!sistemaEscuro);
  });
});
