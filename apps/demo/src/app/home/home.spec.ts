import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeComponent } from './home';

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let component: HomeComponent;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('explica o que é a lib logo no topo', () => {
    expect(host.querySelector('h1')?.textContent).toContain('ng-m3');
    expect(host.textContent).toContain('Material Design 3');
  });

  it('mostra o comando de instalação em 1 linha', () => {
    expect(host.querySelector('code')?.textContent).toBe(
      'npm install ng-m3 @material/web',
    );
  });

  it('tem um cartão com link para cada um dos 4 exemplos + vitrine', () => {
    const links = Array.from(
      host.querySelectorAll<HTMLAnchorElement>('a[href]'),
    ).map((a) => a.getAttribute('href'));
    expect(links).toContain('/exemplo-cadastro');
    expect(links).toContain('/exemplo-lista');
    expect(links).toContain('/exemplo-painel');
    expect(links).toContain('/exemplo-configuracoes');
    expect(links).toContain('/showcase');
  });

  it('tem selos de acessibilidade e tema', () => {
    expect(host.textContent).toContain('Acessível');
    expect(host.textContent).toMatch(/claro e escuro/i);
  });

  it('linka pro repositório no GitHub e pro pacote no npm', () => {
    const links = Array.from(
      host.querySelectorAll<HTMLAnchorElement>('a[href]'),
    ).map((a) => a.getAttribute('href'));
    expect(links).toContain('https://github.com/israelclucena/ng-m3');
    expect(links).toContain('https://www.npmjs.com/package/ng-m3');
  });

  it('botão de copiar escreve o comando de instalação no clipboard e anuncia via aria-live', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    await component.copiarInstalacao();
    fixture.detectChanges();

    expect(writeText).toHaveBeenCalledWith('npm install ng-m3 @material/web');
    expect(component['copiarAnuncio']()).toContain('copiado');
  });

  it('diz a verdade sobre o que está no npm', () => {
    expect(host.textContent).toContain('0.1.1');
    expect(host.textContent).toMatch(/0\.2\.0, que não foi publicada/);
    expect(host.textContent).not.toMatch(/pronta pra produção/);
  });
});
