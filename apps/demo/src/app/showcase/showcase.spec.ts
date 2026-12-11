import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ShowcaseComponent, SHOWCASE_ITEMS } from './showcase';

describe('ShowcaseComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShowcaseComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('exibe exatamente 10 componentes na vitrine', () => {
    expect(SHOWCASE_ITEMS.length).toBe(10);
  });

  it('cada item tem id, título, descrição e código não vazios', () => {
    for (const item of SHOWCASE_ITEMS) {
      expect(item.id.length).toBeGreaterThan(0);
      expect(item.title.length).toBeGreaterThan(0);
      expect(item.description.length).toBeGreaterThan(0);
      expect(item.code.length).toBeGreaterThan(0);
    }
  });

  it('renderiza uma seção por item, com título visível', async () => {
    const fixture = TestBed.createComponent(ShowcaseComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    const sections = compiled.querySelectorAll('.showcase-item');
    expect(sections.length).toBe(SHOWCASE_ITEMS.length);

    const titles = Array.from(compiled.querySelectorAll('.showcase-item h2')).map(
      (el) => el.textContent?.trim(),
    );
    for (const item of SHOWCASE_ITEMS) {
      expect(titles).toContain(item.title);
    }
  });

  it('botão de copiar usa a clipboard API e mostra feedback', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    const fixture = TestBed.createComponent(ShowcaseComponent);
    await fixture.whenStable();
    const instance = fixture.componentInstance;

    const first = SHOWCASE_ITEMS[0];
    await instance.copy(first);

    expect(writeText).toHaveBeenCalledWith(first.code);
    expect(instance.copiedId()).toBe(first.id);
  });
});
