import { appRoutes } from '../app.routes';
import { SHOWCASE_ITEMS } from '../showcase/showcase';
import { SEARCH_INDEX } from './search-index';

describe('SEARCH_INDEX', () => {
  it('tem exatamente uma entrada de página por rota navegável de app.routes.ts', () => {
    const rotasNavegaveis = appRoutes
      .filter((rota) => typeof rota.path === 'string' && !rota.path.includes('*'))
      .map((rota) => (rota.path ? `/${rota.path}` : '/'));

    expect(rotasNavegaveis.length).toBeGreaterThan(0);

    const rotasNoIndice = SEARCH_INDEX.filter((item) => item.kind === 'pagina').map((item) => item.routePath);

    expect(new Set(rotasNoIndice)).toEqual(new Set(rotasNavegaveis));
    expect(rotasNoIndice.length).toBe(rotasNavegaveis.length);
  });

  it('tem exatamente uma entrada de componente por item da vitrine', () => {
    const idsVitrine = SHOWCASE_ITEMS.map((item) => item.id);
    expect(idsVitrine.length).toBeGreaterThan(0);

    const idsNoIndice = SEARCH_INDEX.filter((item) => item.kind === 'componente').map((item) =>
      item.routePath.replace('/showcase#', ''),
    );

    expect(new Set(idsNoIndice)).toEqual(new Set(idsVitrine));
    expect(idsNoIndice.length).toBe(idsVitrine.length);
  });

  it('toda entrada tem label, rota e palavras-chave não vazios', () => {
    for (const entry of SEARCH_INDEX) {
      expect(entry.label.length).toBeGreaterThan(0);
      expect(entry.routePath.length).toBeGreaterThan(0);
      expect(entry.keywords.length).toBeGreaterThan(0);
    }
  });

  it('palavras-chave em pt-BR do exemplo do card batem com a busca sem acento (botão, form, tema)', () => {
    const porLabel = (label: string) => SEARCH_INDEX.find((item) => item.label === label);

    expect(porLabel('Button')?.keywords).toContain('botao');
    expect(porLabel('Exemplo: cadastro')?.keywords).toContain('form');
    expect(porLabel('Tema ao vivo')?.keywords).toContain('tema');
  });
});
