// Fonte única da extração do trecho de uso por componente da vitrine.
// Usado por tools/gerar-codigo-vitrine.mjs (gera showcase-codigo.generated.ts)
// E por showcase.spec.ts (teste que falha se o HTML da vitrine divergir do
// trecho exibido/copiado) — as duas pontas leem o mesmo bloco @case do
// showcase.html pela mesma função, então não há como um lado ficar
// desatualizado sem o outro perceber.

/**
 * Extrai o conteúdo (já sem indentação comum) do bloco
 * `@case ('<id>') { ... }` de dentro de um `@switch` no showcase.html.
 */
export function extrairBlocoCase(html, id) {
  const marcador = `@case ('${id}') {`;
  const inicio = html.indexOf(marcador);
  if (inicio === -1) {
    throw new Error(`Bloco @case ('${id}') não encontrado na vitrine.`);
  }

  let profundidade = 0;
  let fimConteudo = -1;
  const inicioChaves = inicio + marcador.length - 1;
  for (let i = inicioChaves; i < html.length; i++) {
    const c = html[i];
    if (c === '{') profundidade++;
    else if (c === '}') {
      profundidade--;
      if (profundidade === 0) {
        fimConteudo = i;
        break;
      }
    }
  }
  if (fimConteudo === -1) {
    throw new Error(`Bloco @case ('${id}') sem fechamento balanceado.`);
  }

  const bruto = html.slice(inicioChaves + 1, fimConteudo);
  return dedentar(bruto);
}

function dedentar(bruto) {
  const linhas = bruto.replace(/^\n/, '').replace(/[ \t]+$/gm, '').split('\n');
  while (linhas.length && linhas[0].trim() === '') linhas.shift();
  while (linhas.length && linhas[linhas.length - 1].trim() === '') linhas.pop();

  const indentacoes = linhas
    .filter((l) => l.trim().length > 0)
    .map((l) => l.match(/^\s*/)[0].length);
  const minIndent = indentacoes.length ? Math.min(...indentacoes) : 0;

  return linhas.map((l) => l.slice(minIndent)).join('\n');
}

const SELETOR_REGEX = /<([a-z][a-z0-9-]*)/gi;

/** Lista (sem duplicatas, na ordem de 1ª ocorrência) das tags usadas no trecho. */
export function extrairSeletores(snippet) {
  const vistos = [];
  const marcados = new Set();
  let m;
  SELETOR_REGEX.lastIndex = 0;
  while ((m = SELETOR_REGEX.exec(snippet))) {
    const tag = m[1].toLowerCase();
    if (!marcados.has(tag)) {
      marcados.add(tag);
      vistos.push(tag);
    }
  }
  return vistos;
}
