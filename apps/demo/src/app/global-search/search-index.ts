import { appRoutes } from '../app.routes';
import { SHOWCASE_ITEMS } from '../showcase/showcase';

export type SearchEntryKind = 'pagina' | 'componente';

export interface SearchEntry {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly routePath: string;
  readonly kind: SearchEntryKind;
  readonly keywords: string;
}

function semAcento(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/**
 * Rótulo curto + sinônimos em pt-BR por rota. O `title` de app.routes.ts já
 * existe mas carrega o sufixo "— ng-m3" e é grande demais pro resultado de
 * busca; aqui é só cosmético — a ENUMERAÇÃO das rotas (quais existem) vem
 * sempre de appRoutes, nunca escrita à mão, então uma rota nova sempre
 * ganha uma entrada (com rótulo genérico, na pior das hipóteses).
 */
const ROTA_INFO: Readonly<Record<string, { readonly label: string; readonly keywords: string }>> = {
  '': { label: 'Início', keywords: 'home pagina inicial apresentacao instalacao' },
  showcase: { label: 'Vitrine de componentes', keywords: 'componentes lista de componentes catalogo' },
  'readme-demo': { label: 'README demo', keywords: 'npm captura de tela screenshot' },
  'theme-guide': { label: 'Guia de tema', keywords: 'tema claro escuro cor da marca guia' },
  'tema-ao-vivo': { label: 'Tema ao vivo', keywords: 'tema cor claro escuro variaveis css' },
  'guia-formularios': {
    label: 'Guia de formulários',
    keywords: 'form formulario signal forms formfield validacao erro mensagem desabilitado campo controle codigo guia',
  },
  'exemplo-cadastro': { label: 'Exemplo: cadastro', keywords: 'form formulario cadastro validacao' },
  'exemplo-lista': { label: 'Exemplo: lista', keywords: 'lista busca filtro chips' },
  'exemplo-painel': { label: 'Exemplo: painel', keywords: 'painel navegacao abas dashboard' },
  'exemplo-configuracoes': { label: 'Exemplo: configurações', keywords: 'configuracoes preferencias form interruptor' },
  'exemplo-formulario-etapas': {
    label: 'Exemplo: formulário em etapas',
    keywords: 'form formulario etapas wizard assistente',
  },
  'exemplo-entrar': {
    label: 'Exemplo: entrar na conta',
    keywords: 'login entrar senha password recuperar esqueci a senha bloqueio autenticacao',
  },
  'exemplo-tabela': {
    label: 'Exemplo: tabela',
    keywords:
      'tabela pedidos busca filtro chips caixa de selecao selecao em lote menu de linha paginacao ordenacao coluna aria-sort',
  },
};

/** Sinônimos em pt-BR por componente da vitrine (ids vêm de SHOWCASE_ITEMS). */
const COMPONENTE_KEYWORDS: Readonly<Record<string, string>> = {
  button: 'botao',
  'icon-button': 'botao de icone icone',
  card: 'cartao',
  checkbox: 'caixa de selecao marcar',
  switch: 'interruptor liga desliga',
  input: 'campo de texto',
  select: 'selecao dropdown combobox',
  tabs: 'abas',
  chip: 'etiqueta',
  list: 'lista',
  dialog: 'dialogo modal janela',
};

function paginasDoIndice(): SearchEntry[] {
  return appRoutes
    .filter((rota) => typeof rota.path === 'string' && !rota.path.includes('*'))
    .map((rota) => {
      const path = rota.path as string;
      const info = ROTA_INFO[path];
      const tituloCompleto = typeof rota.title === 'string' ? rota.title : '';
      const label = info?.label ?? tituloCompleto ?? path;
      return {
        id: `pagina-${path || 'inicio'}`,
        label,
        description: tituloCompleto,
        routePath: path ? `/${path}` : '/',
        kind: 'pagina' as const,
        keywords: semAcento([label, tituloCompleto, info?.keywords ?? ''].join(' ')),
      };
    });
}

function componentesDoIndice(): SearchEntry[] {
  return SHOWCASE_ITEMS.map((item) => ({
    id: `componente-${item.id}`,
    label: item.title,
    description: item.description,
    routePath: `/showcase#${item.id}`,
    kind: 'componente' as const,
    keywords: semAcento([item.title, item.description, COMPONENTE_KEYWORDS[item.id] ?? ''].join(' ')),
  }));
}

/**
 * Índice de busca da demo: toda página navegável (de appRoutes) + todo
 * componente da vitrine (de SHOWCASE_ITEMS). Nenhuma das duas listas é
 * escrita à mão aqui — search-index.spec.ts prova a cobertura 1:1.
 */
export const SEARCH_INDEX: readonly SearchEntry[] = [...paginasDoIndice(), ...componentesDoIndice()];
