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

  it('sem busca, filteredItems mostra todos os componentes', () => {
    const fixture = TestBed.createComponent(ShowcaseComponent);
    const instance = fixture.componentInstance;

    expect(instance.filteredItems()).toEqual(SHOWCASE_ITEMS);
  });

  it('busca filtra por título, sem diferenciar maiúsculas/minúsculas', () => {
    const fixture = TestBed.createComponent(ShowcaseComponent);
    const instance = fixture.componentInstance;

    instance.onQueryChange('BUTT');

    expect(instance.filteredItems().map((i) => i.id)).toEqual(['button', 'icon-button']);
  });

  it('busca sem correspondência retorna lista vazia', () => {
    const fixture = TestBed.createComponent(ShowcaseComponent);
    const instance = fixture.componentInstance;

    instance.onQueryChange('zzz-nao-existe');

    expect(instance.filteredItems()).toEqual([]);
  });

  it('limpar a busca (string vazia ou só espaços) volta a mostrar todos', () => {
    const fixture = TestBed.createComponent(ShowcaseComponent);
    const instance = fixture.componentInstance;

    instance.onQueryChange('card');
    expect(instance.filteredItems().length).toBe(1);

    instance.onQueryChange('   ');
    expect(instance.filteredItems()).toEqual(SHOWCASE_ITEMS);
  });

  it('sem correspondência, mostra o botão "Limpar busca"; com resultados, o botão some', async () => {
    const fixture = TestBed.createComponent(ShowcaseComponent);
    const instance = fixture.componentInstance;
    const compiled = fixture.nativeElement as HTMLElement;

    instance.onQueryChange('zzz-nao-existe');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(compiled.querySelector('.clear-search-btn')).toBeTruthy();

    instance.onQueryChange('button');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(compiled.querySelector('.clear-search-btn')).toBeFalsy();
  });

  it('clicar em "Limpar busca" zera a query e volta a mostrar todos os componentes', async () => {
    const fixture = TestBed.createComponent(ShowcaseComponent);
    const instance = fixture.componentInstance;
    const compiled = fixture.nativeElement as HTMLElement;

    instance.onQueryChange('zzz-nao-existe');
    fixture.detectChanges();
    await fixture.whenStable();

    const clearBtn = compiled.querySelector<HTMLButtonElement>('.clear-search-btn');
    expect(clearBtn).toBeTruthy();
    clearBtn!.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(instance.query()).toBe('');
    expect(instance.filteredItems()).toEqual(SHOWCASE_ITEMS);
    expect(compiled.querySelector('.clear-search-btn')).toBeFalsy();
  });

  it('a busca é acessível por teclado: input nativo com label, sem handlers de mouse-only', async () => {
    const fixture = TestBed.createComponent(ShowcaseComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    const searchField = compiled.querySelector('.search-bar iu-input');
    expect(searchField).toBeTruthy();
    expect(searchField?.getAttribute('label')).toBe('Buscar componente');
    expect(searchField?.getAttribute('type')).toBe('search');
  });

  it('digitar na busca atualiza a seção renderizada (@for ligado a filteredItems)', async () => {
    const fixture = TestBed.createComponent(ShowcaseComponent);
    await fixture.whenStable();
    const instance = fixture.componentInstance;

    instance.onQueryChange('select');
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const titles = Array.from(compiled.querySelectorAll('.showcase-item h2')).map((el) =>
      el.textContent?.trim(),
    );
    expect(titles).toEqual(['Select']);
  });

  describe('âncora/link direto por componente', () => {
    const originalHash = window.location.hash;

    beforeEach(() => {
      Element.prototype.scrollIntoView = jest.fn();
    });

    afterEach(() => {
      window.location.hash = originalHash;
    });

    it('cada seção ganha id igual ao id do item, usável como âncora', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();
      const compiled = fixture.nativeElement as HTMLElement;

      for (const item of SHOWCASE_ITEMS) {
        const section = compiled.querySelector(`.showcase-item#${item.id}`);
        expect(section).toBeTruthy();
      }
    });

    it('botão "Copiar link" escreve a URL com a âncora do item na clipboard', async () => {
      const writeText = jest.fn().mockResolvedValue(undefined);
      Object.assign(navigator, { clipboard: { writeText } });

      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();
      const instance = fixture.componentInstance;

      const item = SHOWCASE_ITEMS.find((i) => i.id === 'select')!;
      await instance.copyLink(item);

      expect(writeText).toHaveBeenCalledWith(
        `${window.location.origin}${window.location.pathname}#select`,
      );
      expect(instance.copiedLinkId()).toBe('select');
    });

    it('abrir a página com #<id> na URL rola até a seção e move o foco pra ela', async () => {
      window.location.hash = '#select';

      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();
      const compiled = fixture.nativeElement as HTMLElement;

      const target = compiled.querySelector<HTMLElement>('.showcase-item#select')!;
      expect(target).toBeTruthy();
      expect(target.scrollIntoView).toHaveBeenCalled();
      expect(target.getAttribute('tabindex')).toBe('-1');
      expect(document.activeElement).toBe(target);
    });

    it('sem âncora na URL, não mexe no foco', async () => {
      window.location.hash = '';

      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();

      expect(document.activeElement).not.toBe(
        (fixture.nativeElement as HTMLElement).querySelector('.showcase-item#button'),
      );
    });
  });
});
