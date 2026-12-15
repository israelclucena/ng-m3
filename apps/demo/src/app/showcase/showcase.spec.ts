import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ShowcaseComponent, SHOWCASE_ITEMS } from './showcase';
import { SHOWCASE_SELOS } from './showcase-selos.generated';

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

  describe('botão "Copiar código": acessível e com retorno', () => {
    afterEach(() => {
      jest.useRealTimers();
    });

    it('cada botão de copiar tem nome acessível distinto por componente', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();
      const compiled = fixture.nativeElement as HTMLElement;

      const buttons = Array.from(compiled.querySelectorAll<HTMLButtonElement>('.copy-btn'));
      expect(buttons.length).toBe(SHOWCASE_ITEMS.length);

      const names = buttons.map((b) => b.textContent?.trim());
      for (const item of SHOWCASE_ITEMS) {
        expect(names).toContain(`Copiar código: ${item.title}`);
      }
      expect(new Set(names).size).toBe(names.length);
    });

    it('copiar anuncia a ação via aria-live e troca o texto do botão', async () => {
      const writeText = jest.fn().mockResolvedValue(undefined);
      Object.assign(navigator, { clipboard: { writeText } });

      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();
      const instance = fixture.componentInstance;
      const compiled = fixture.nativeElement as HTMLElement;

      const item = SHOWCASE_ITEMS[0];
      await instance.copy(item);
      fixture.detectChanges();

      const live = compiled.querySelector('[aria-live="polite"].visually-hidden');
      expect(live).toBeTruthy();
      expect(live?.textContent).toContain(item.title);
      expect(live?.textContent).toContain('copiado');

      const btn = Array.from(compiled.querySelectorAll('.copy-btn')).find((b) =>
        b.textContent?.includes(item.title),
      );
      expect(btn?.textContent?.trim()).toBe(`Copiado: ${item.title}!`);
    });

    it('volta ao estado inicial (texto e anúncio) em 2s, não antes', () => {
      jest.useFakeTimers();
      const writeText = jest.fn().mockResolvedValue(undefined);
      Object.assign(navigator, { clipboard: { writeText } });

      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;
      const item = SHOWCASE_ITEMS[0];

      instance.copy(item);

      return Promise.resolve().then(() => {
        expect(instance.copiedId()).toBe(item.id);

        jest.advanceTimersByTime(1999);
        expect(instance.copiedId()).toBe(item.id);
        expect(instance.copyAnnouncement()).not.toBe('');

        jest.advanceTimersByTime(1);
        expect(instance.copiedId()).toBeNull();
        expect(instance.copyAnnouncement()).toBe('');
      });
    });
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

  describe('selos por componente (gerados de dados reais do repo)', () => {
    it('todo item da vitrine tem um selo gerado, com os 3 campos tipados', () => {
      for (const item of SHOWCASE_ITEMS) {
        const selo = SHOWCASE_SELOS[item.id];
        expect(selo).toBeTruthy();
        expect(typeof selo.temTeste).toBe('boolean');
        expect(typeof selo.temExemplo).toBe('boolean');
        expect(typeof selo.passaAxe === 'boolean' || selo.passaAxe === null).toBe(true);
      }
    });

    it('renderiza 3 selos por componente, refletindo seloDe(item.id)', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();
      const instance = fixture.componentInstance;
      const compiled = fixture.nativeElement as HTMLElement;

      for (const item of SHOWCASE_ITEMS) {
        const section = compiled.querySelector(`.showcase-item#${item.id}`)!;
        const selos = section.querySelectorAll('.selo');
        expect(selos.length).toBe(3);

        const selo = instance.seloDe(item.id);
        const textos = Array.from(selos).map((el) => el.textContent?.trim());
        expect(textos.some((t) => t?.includes('Tem teste automatizado'))).toBe(true);
        expect(textos.some((t) => t?.includes('Passa no teste de acessibilidade'))).toBe(true);
        expect(textos.some((t) => t?.includes('Tem exemplo de uso'))).toBe(true);

        const [teste, acessibilidade, exemplo] = Array.from(selos);
        expect(teste.classList.contains('selo-ok')).toBe(selo.temTeste);
        expect(acessibilidade.classList.contains('selo-ok')).toBe(selo.passaAxe === true);
        expect(exemplo.classList.contains('selo-ok')).toBe(selo.temExemplo);
      }
    });

    it('seloDe retorna selo neutro (sem quebrar) pra um id desconhecido', () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;

      expect(instance.seloDe('componente-que-nao-existe')).toEqual({
        temTeste: false,
        temExemplo: false,
        passaAxe: null,
        violacoesAxe: null,
      });
    });
  });
});
