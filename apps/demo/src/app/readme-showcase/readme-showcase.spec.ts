import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ReadmeShowcaseComponent, README_SHOWCASE_ITEMS } from './readme-showcase';

describe('ReadmeShowcaseComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReadmeShowcaseComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('expõe exatamente os 6 componentes mais usados, nesta ordem', () => {
    expect(README_SHOWCASE_ITEMS.map((i) => i.id)).toEqual([
      'button',
      'select',
      'card',
      'list',
      'chip',
      'input',
    ]);
  });

  it('cada item tem id, título e código não vazios', () => {
    for (const item of README_SHOWCASE_ITEMS) {
      expect(item.id.length).toBeGreaterThan(0);
      expect(item.title.length).toBeGreaterThan(0);
      expect(item.code.length).toBeGreaterThan(0);
    }
  });

  it('monta a página: um par preview+código por item, com os componentes reais', async () => {
    const fixture = TestBed.createComponent(ReadmeShowcaseComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelectorAll('section.pair').length).toBe(6);
    expect(host.querySelectorAll('pre.code').length).toBe(6);
    expect(host.querySelector('iu-button')).toBeTruthy();
    expect(host.querySelector('iu-select')).toBeTruthy();
    expect(host.querySelector('iu-card')).toBeTruthy();
    expect(host.querySelector('iu-list')).toBeTruthy();
    expect(host.querySelector('iu-chip')).toBeTruthy();
    expect(host.querySelector('iu-input')).toBeTruthy();
  });

  it('alterna entre tema claro e escuro', async () => {
    const fixture = TestBed.createComponent(ReadmeShowcaseComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const root = () => host.querySelector('.readme-showcase') as HTMLElement;

    expect(root().classList.contains('theme-dark')).toBe(false);

    fixture.componentInstance.toggleTheme();
    await fixture.whenStable();
    expect(root().classList.contains('theme-dark')).toBe(true);

    fixture.componentInstance.toggleTheme();
    await fixture.whenStable();
    expect(root().classList.contains('theme-dark')).toBe(false);
  });
});
