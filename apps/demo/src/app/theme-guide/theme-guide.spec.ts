import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ThemeService } from 'ng-m3';
import { ThemeGuideComponent } from './theme-guide';

describe('ThemeGuideComponent', () => {
  let originalMatchMedia: typeof window.matchMedia;

  beforeEach(async () => {
    document.documentElement.className = '';
    document.documentElement.removeAttribute('style');
    localStorage.clear();

    // jsdom não implementa matchMedia; ThemeService chama no construtor
    // (igual ao mock em theme.service.spec.ts, aqui só pra não quebrar).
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
      imports: [ThemeGuideComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
  });

  it('renderiza os três modos e as paletas disponíveis', async () => {
    const fixture = TestBed.createComponent(ThemeGuideComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    const modeButtons = host.querySelectorAll('.mode-btn');
    expect(modeButtons.length).toBe(3);

    const paletteButtons = host.querySelectorAll('.palette-btn');
    const theme = TestBed.inject(ThemeService);
    expect(paletteButtons.length).toBe(theme.availablePalettes.length);
  });

  it('clicar em "Escuro" liga o ThemeService real e aplica dark-theme + variável em :root', async () => {
    const fixture = TestBed.createComponent(ThemeGuideComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const theme = TestBed.inject(ThemeService);

    expect(document.documentElement.classList.contains('dark-theme')).toBe(false);

    const darkBtn = Array.from(host.querySelectorAll<HTMLButtonElement>('.mode-btn')).find((b) =>
      b.textContent?.includes('Escuro'),
    );
    darkBtn?.click();
    fixture.detectChanges();
    TestBed.tick();

    expect(theme.mode()).toBe('dark');
    expect(theme.isDark()).toBe(true);
    expect(document.documentElement.classList.contains('dark-theme')).toBe(true);
  });

  it('clicar numa paleta troca a cor da marca aplicada em :root via ThemeService', async () => {
    const fixture = TestBed.createComponent(ThemeGuideComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const theme = TestBed.inject(ThemeService);

    const oceanBtn = Array.from(host.querySelectorAll<HTMLButtonElement>('.palette-btn')).find((b) =>
      b.textContent?.includes('Ocean'),
    );
    oceanBtn?.click();
    fixture.detectChanges();
    TestBed.tick();

    expect(theme.paletteKey()).toBe('ocean');
    const root = document.documentElement;
    expect(root.style.getPropertyValue('--md-sys-color-primary')).toBe(theme.palette().primary);
  });

  it('voltar para claro remove a classe dark-theme de :root', async () => {
    const fixture = TestBed.createComponent(ThemeGuideComponent);
    await fixture.whenStable();
    const theme = TestBed.inject(ThemeService);

    theme.setMode('dark');
    TestBed.tick();
    expect(document.documentElement.classList.contains('dark-theme')).toBe(true);

    const host = fixture.nativeElement as HTMLElement;
    const lightBtn = Array.from(host.querySelectorAll<HTMLButtonElement>('.mode-btn')).find((b) =>
      b.textContent?.includes('Claro'),
    );
    lightBtn?.click();
    fixture.detectChanges();
    TestBed.tick();

    expect(document.documentElement.classList.contains('dark-theme')).toBe(false);
  });
});
