import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ShowcaseComponent, SHOWCASE_ITEMS } from './showcase';
import { SHOWCASE_SELOS } from './showcase-selos.generated';
import { SHOWCASE_CODIGO } from './showcase-codigo.generated';
import { extrairBlocoCase } from './vitrine-codigo-extrator.mjs';

const SHOWCASE_HTML_PATH = join(__dirname, 'showcase.html');

describe('ShowcaseComponent', () => {
  const ORIGINAL_URL = '/showcase';

  beforeEach(async () => {
    // A busca/filtro agora espelha na URL real (replaceState) — sem isso,
    // um teste que digita na busca vazaria query string pro próximo teste,
    // que lê a URL na construção.
    window.history.replaceState(null, '', ORIGINAL_URL);
    await TestBed.configureTestingModule({
      imports: [ShowcaseComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    window.history.replaceState(null, '', ORIGINAL_URL);
  });

  it('exibe exatamente 11 componentes na vitrine', () => {
    expect(SHOWCASE_ITEMS.length).toBe(11);
  });

  describe('código copiável dos 11 componentes (fonte única)', () => {
    const IDS_COM_CODIGO_GERADO = SHOWCASE_ITEMS.map((item) => item.id);
    const htmlReal = readFileSync(SHOWCASE_HTML_PATH, 'utf-8');

    it.each(IDS_COM_CODIGO_GERADO)(
      'trecho gerado de "%s" é o mesmo bloco @case que o showcase.html compila agora',
      (id) => {
        const templateAoVivo = extrairBlocoCase(htmlReal, id);
        expect(SHOWCASE_CODIGO[id].template).toBe(templateAoVivo);
      },
    );

    it.each(IDS_COM_CODIGO_GERADO)(
      'item exibido/copiado de "%s" inclui o import e o template gerados (sem duplicação à mão)',
      (id) => {
        const item = SHOWCASE_ITEMS.find((i) => i.id === id);
        expect(item?.code).toBe(SHOWCASE_CODIGO[id].code);
        expect(item?.code).toContain(SHOWCASE_CODIGO[id].importLine);
        expect(item?.code).toContain(SHOWCASE_CODIGO[id].template.replace(/^(?=.)/gm, '    '));
      },
    );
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
    if (!clearBtn) throw new Error('clear-search-btn não encontrado');
    clearBtn.click();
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

  it('cada bloco de código é uma região com nome próprio, que cita o componente', async () => {
    const fixture = TestBed.createComponent(ShowcaseComponent);
    fixture.detectChanges();
    await fixture.whenStable();

    const regioes = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('.showcase-item pre[role="region"]'),
    ].map((r) => r.getAttribute('aria-label'));

    expect(regioes).toEqual(
      SHOWCASE_ITEMS.map((i) => `Código do exemplo de ${i.title}, role com scroll horizontal`),
    );
    expect(new Set(regioes).size).toBe(SHOWCASE_ITEMS.length);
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

      const item = SHOWCASE_ITEMS.find((i) => i.id === 'select');
      if (!item) throw new Error('item "select" não encontrado em SHOWCASE_ITEMS');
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

      const target = compiled.querySelector<HTMLElement>('.showcase-item#select');
      expect(target).toBeTruthy();
      if (!target) throw new Error('.showcase-item#select não encontrado');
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

  describe('filtro de vitrine por selo', () => {
    function stubSelos(instance: ShowcaseComponent, overrides: Record<string, Partial<ReturnType<ShowcaseComponent['seloDe']>>>) {
      const original = instance.seloDe.bind(instance);
      jest.spyOn(instance, 'seloDe').mockImplementation((id: string) => ({
        ...original(id),
        ...(overrides[id] ?? {}),
      }));
    }

    it('sem filtro ativo, filteredItems mostra todos os componentes', () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;

      expect(instance.filtroTeste()).toBe(false);
      expect(instance.filtroAxe()).toBe(false);
      expect(instance.filtroExemplo()).toBe(false);
      expect(instance.filteredItems()).toEqual(SHOWCASE_ITEMS);
    });

    it('filtro "tem teste" sozinho restringe aos itens com temTeste=true', () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;
      stubSelos(instance, {
        button: { temTeste: true },
        card: { temTeste: true },
        select: { temTeste: false },
      });

      instance.toggleFiltroTeste();

      const ids = instance.filteredItems().map((i) => i.id);
      expect(ids).toContain('button');
      expect(ids).toContain('card');
      expect(ids).not.toContain('select');
    });

    it('filtro "passa axe" usa passaAxe === true (null não conta como passa)', () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;
      stubSelos(instance, {
        button: { passaAxe: true },
        card: { passaAxe: null },
        select: { passaAxe: false },
      });

      instance.toggleFiltroAxe();

      const ids = instance.filteredItems().map((i) => i.id);
      expect(ids).toContain('button');
      expect(ids).not.toContain('card');
      expect(ids).not.toContain('select');
    });

    it('os 3 filtros são combináveis entre si (AND, não OR)', () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;
      jest.spyOn(instance, 'seloDe').mockImplementation((id: string) => ({
        temTeste: id === 'button' || id === 'card',
        temExemplo: id === 'button' || id === 'select',
        passaAxe: true,
        violacoesAxe: 0,
      }));

      instance.toggleFiltroTeste();
      instance.toggleFiltroExemplo();

      expect(instance.filteredItems().map((i) => i.id)).toEqual(['button']);
    });

    it('filtro de selo é combinável com a busca por texto (AND)', () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;
      stubSelos(instance, {
        button: { temTeste: true },
        'icon-button': { temTeste: false },
      });

      instance.onQueryChange('butt');
      instance.toggleFiltroTeste();

      expect(instance.filteredItems().map((i) => i.id)).toEqual(['button']);
    });

    it('filtro sem correspondência nenhuma retorna lista vazia e mensagem de estado vazio sem citar a busca', () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;
      jest.spyOn(instance, 'seloDe').mockReturnValue({
        temTeste: false,
        temExemplo: false,
        passaAxe: false,
        violacoesAxe: 1,
      });

      instance.toggleFiltroTeste();

      expect(instance.filteredItems()).toEqual([]);
      expect(instance.emptyStateMessage()).toBe('Nenhum componente encontrado com os filtros selecionados.');
      expect(instance.emptyStateMessage()).not.toContain('"');
    });

    it('estado vazio combinando busca + filtro menciona ambos na mensagem', () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;
      jest.spyOn(instance, 'seloDe').mockReturnValue({
        temTeste: false,
        temExemplo: false,
        passaAxe: false,
        violacoesAxe: 1,
      });

      instance.onQueryChange('button');
      instance.toggleFiltroTeste();

      expect(instance.filteredItems()).toEqual([]);
      expect(instance.emptyStateMessage()).toBe(
        'Nenhum componente encontrado para "button" com os filtros selecionados.',
      );
    });

    it('os 3 botões de filtro são <button> nativos com aria-pressed refletindo o estado (operáveis por teclado)', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;

      const buttons = Array.from(compiled.querySelectorAll<HTMLButtonElement>('.filter-bar .filter-btn'));
      expect(buttons.length).toBe(3);
      for (const btn of buttons) {
        expect(btn.tagName).toBe('BUTTON');
        expect(btn.getAttribute('type')).toBe('button');
        expect(btn.getAttribute('aria-pressed')).toBe('false');
      }

      buttons[0].click();
      fixture.detectChanges();
      await fixture.whenStable();

      expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
    });

    it('a contagem anunciada (aria-live) reflete o filtro aplicado via clique no DOM', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;
      jest.spyOn(instance, 'seloDe').mockReturnValue({
        temTeste: false,
        temExemplo: false,
        passaAxe: false,
        violacoesAxe: 1,
      });
      fixture.detectChanges();
      await fixture.whenStable();
      const compiled = fixture.nativeElement as HTMLElement;

      const btn = compiled.querySelector<HTMLButtonElement>('.filter-bar .filter-btn');
      if (!btn) throw new Error('.filter-bar .filter-btn não encontrado');
      btn.click();
      fixture.detectChanges();
      await fixture.whenStable();

      const live = compiled.querySelector('.search-result-count[aria-live="polite"]');
      expect(live?.textContent?.trim()).toBe('Nenhum componente encontrado com os filtros selecionados.');
    });

    it('"Limpar busca e filtros" zera a query e os 3 filtros, volta a mostrar todos', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;
      instance.onQueryChange('zzz-nao-existe');
      instance.toggleFiltroTeste();
      instance.toggleFiltroAxe();
      fixture.detectChanges();
      await fixture.whenStable();
      const compiled = fixture.nativeElement as HTMLElement;

      const clearBtn = compiled.querySelector<HTMLButtonElement>('.clear-search-btn');
      expect(clearBtn).toBeTruthy();
      if (!clearBtn) throw new Error('clear-search-btn não encontrado');
      clearBtn.click();
      fixture.detectChanges();
      await fixture.whenStable();

      expect(instance.query()).toBe('');
      expect(instance.filtroTeste()).toBe(false);
      expect(instance.filtroAxe()).toBe(false);
      expect(instance.filtroExemplo()).toBe(false);
      expect(instance.filteredItems()).toEqual(SHOWCASE_ITEMS);
    });
  });

  describe('busca e filtros persistidos na query string (link com ida e volta)', () => {
    it('sem busca/filtro, a URL fica limpa (sem "?")', () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;

      expect(instance.query()).toBe('');
      expect(window.location.search).toBe('');
    });

    it('digitar na busca escreve "?q=" na URL via replaceState', () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;

      instance.onQueryChange('button');

      expect(window.location.search).toBe('?q=button');
    });

    it('ligar um filtro de selo escreve o seu parâmetro na URL, combinável com a busca', () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;

      instance.onQueryChange('card');
      instance.toggleFiltroTeste();
      instance.toggleFiltroAxe();

      const params = new URLSearchParams(window.location.search);
      expect(params.get('q')).toBe('card');
      expect(params.get('teste')).toBe('1');
      expect(params.get('axe')).toBe('1');
      expect(params.has('exemplo')).toBe(false);
    });

    it('limpar busca e filtros devolve a URL ao estado limpo (sem "?")', () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;

      instance.onQueryChange('zzz-nao-existe');
      instance.toggleFiltroTeste();
      expect(window.location.search).not.toBe('');

      instance.limparBuscaEFiltros();

      expect(window.location.search).toBe('');
    });

    it('preserva a âncora (#id) existente na URL ao sincronizar busca/filtro', () => {
      window.history.replaceState(null, '', '/showcase#select');
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;

      instance.toggleFiltroAxe();

      expect(window.location.hash).toBe('#select');
      expect(window.location.search).toBe('?axe=1');
    });

    it('abrir a página com "?q=&teste=1" na URL restaura a busca e o filtro nos signals (abrir o link)', () => {
      window.history.replaceState(null, '', '/showcase?q=select&teste=1');

      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;

      expect(instance.query()).toBe('select');
      expect(instance.filtroTeste()).toBe(true);
      expect(instance.filtroAxe()).toBe(false);
      expect(instance.filteredItems().map((i) => i.id)).toEqual(
        SHOWCASE_ITEMS.filter((i) => i.id === 'select').map((i) => i.id),
      );
    });

    it('abrir a página com "?exemplo=1" restaura só esse filtro, os outros ficam desligados', () => {
      window.history.replaceState(null, '', '/showcase?exemplo=1');

      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;

      expect(instance.query()).toBe('');
      expect(instance.filtroTeste()).toBe(false);
      expect(instance.filtroAxe()).toBe(false);
      expect(instance.filtroExemplo()).toBe(true);
    });

    it('voltar no navegador (popstate) restaura busca/filtros a partir da URL já alterada pelo browser', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;
      await fixture.whenStable();

      instance.onQueryChange('button');
      expect(window.location.search).toBe('?q=button');

      // O browser já restaurou a URL anterior antes de disparar popstate;
      // o componente só precisa reler e refletir o que já está lá.
      window.history.replaceState(null, '', '/showcase?teste=1');
      window.dispatchEvent(new PopStateEvent('popstate'));
      await fixture.whenStable();

      expect(instance.query()).toBe('');
      expect(instance.filtroTeste()).toBe(true);
      expect(instance.filtroAxe()).toBe(false);
    });

    it('popstate pra uma URL limpa zera busca e filtros', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      const instance = fixture.componentInstance;
      await fixture.whenStable();

      instance.onQueryChange('card');
      instance.toggleFiltroExemplo();
      expect(instance.query()).toBe('card');

      window.history.replaceState(null, '', '/showcase');
      window.dispatchEvent(new PopStateEvent('popstate'));
      await fixture.whenStable();

      expect(instance.query()).toBe('');
      expect(instance.filtroTeste()).toBe(false);
      expect(instance.filtroAxe()).toBe(false);
      expect(instance.filtroExemplo()).toBe(false);
    });
  });

  describe('atalho de teclado "/" foca a busca, Esc limpa', () => {
    // Dispara o keydown a partir de um elemento real (nunca "document" puro:
    // na vida real toda tecla parte de algum elemento focado, no mínimo o body),
    // pra event.target chegar como um Node de verdade no handler do componente.
    function pressKey(key: string, target: HTMLElement = document.body): void {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      target.dispatchEvent(event);
    }

    function searchField(compiled: HTMLElement): HTMLElement {
      const field = compiled.querySelector(
        '.search-bar iu-input md-outlined-text-field, .search-bar iu-input md-filled-text-field',
      );
      if (!field) throw new Error('campo de busca da vitrine não encontrado');
      return field;
    }

    it('contagem "N de M componentes" fica sempre visível, sem busca/filtro', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;

      const live = compiled.querySelector('.search-result-count[aria-live="polite"]');
      expect(live?.textContent?.trim()).toBe(`${SHOWCASE_ITEMS.length} de ${SHOWCASE_ITEMS.length} componentes.`);
    });

    it('"/" foca o campo de busca quando o foco está em outro lugar (ex.: body)', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      const focusSpy = jest.spyOn(searchField(compiled), 'focus');

      pressKey('/', document.body);

      expect(focusSpy).toHaveBeenCalled();
    });

    it('"/" NÃO rouba o foco quando já se está digitando num campo (input nativo)', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      const focusSpy = jest.spyOn(searchField(compiled), 'focus');

      const fakeInput = document.createElement('input');
      document.body.appendChild(fakeInput);

      pressKey('/', fakeInput);

      expect(focusSpy).not.toHaveBeenCalled();
      fakeInput.remove();
    });

    it('"/" NÃO rouba o foco quando já se está digitando dentro do próprio campo de busca', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();
      fixture.detectChanges();
      const compiled = fixture.nativeElement as HTMLElement;
      const field = searchField(compiled);
      const focusSpy = jest.spyOn(field, 'focus');

      pressKey('/', field);

      expect(focusSpy).not.toHaveBeenCalled();
    });

    it('instance.focusSearch() chama focus() no campo de busca real do template', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();
      fixture.detectChanges();
      const instance = fixture.componentInstance;
      const compiled = fixture.nativeElement as HTMLElement;
      const focusSpy = jest.spyOn(searchField(compiled), 'focus');

      instance.focusSearch();

      expect(focusSpy).toHaveBeenCalledTimes(1);
    });

    it('Esc limpa a busca e os filtros quando a tecla parte de dentro do campo de busca', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();
      const instance = fixture.componentInstance;
      instance.onQueryChange('button');
      instance.toggleFiltroTeste();
      fixture.detectChanges();
      await fixture.whenStable();
      const compiled = fixture.nativeElement as HTMLElement;

      pressKey('Escape', searchField(compiled));

      expect(instance.query()).toBe('');
      expect(instance.filtroTeste()).toBe(false);
    });

    it('Esc NÃO limpa a busca quando a tecla parte de fora do campo de busca', async () => {
      const fixture = TestBed.createComponent(ShowcaseComponent);
      await fixture.whenStable();
      const instance = fixture.componentInstance;
      instance.onQueryChange('button');
      fixture.detectChanges();
      await fixture.whenStable();

      const outside = document.createElement('button');
      document.body.appendChild(outside);

      pressKey('Escape', outside);

      expect(instance.query()).toBe('button');
      outside.remove();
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
        const section = compiled.querySelector(`.showcase-item#${item.id}`);
        if (!section) throw new Error(`.showcase-item#${item.id} não encontrado`);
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
