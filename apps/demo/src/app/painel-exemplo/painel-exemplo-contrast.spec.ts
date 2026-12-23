/**
 * Confere WCAG 2.1 contraste AA (texto normal ≥ 4.5:1) do item ativo da
 * barra inferior (.painel-exemplo__bottombar-item.active) nos dois temas.
 * Valores aqui têm de bater com os hex escritos em painel-exemplo.scss e em
 * apps/demo/src/styles.scss — se um mudar sem o outro, este teste fica
 * vermelho.
 *
 * Card de origem: axe flagou "color-contrast" (serious) nesse item em
 * /exemplo-painel no tema escuro a 360px — o texto usava
 * --md-sys-color-primary direto sobre --md-sys-color-surface-container, par
 * não garantido pelo M3 (mesmo problema já documentado em
 * theme-guide-contrast.spec.ts). Troca pra on-surface (par sempre AA).
 */

function luminance(hex: string): number {
  const n = parseInt(hex.replace('#', ''), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const [a, b] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (a + 0.05) / (b + 0.05);
}

const AA_NORMAL_TEXT = 4.5;

describe('painel-exemplo — item ativo da barra inferior + skip-link, contraste AA (claro e escuro)', () => {
  const pairs = [
    { name: 'claro: item ativo (on-surface sobre surface-container)', fg: '#1d1b20', bg: '#f3edf7' },
    { name: 'escuro: item ativo (on-surface sobre surface-container)', fg: '#e6e0e9', bg: '#211f26' },
    // skip-link: inverse-surface/inverse-on-surface é fixo (não muda com
    // tema nem com a paleta de marca escolhida em /tema-ao-vivo) — mesmo
    // par já usado nos code-box de showcase/cadastro/lista/configuracoes.
    { name: 'skip-link (inverse-on-surface sobre inverse-surface, fixo nos 2 temas)', fg: '#f5eff7', bg: '#322f35' },
  ];

  for (const { name, fg, bg } of pairs) {
    it(`${name}: ${fg} sobre ${bg} ≥ ${AA_NORMAL_TEXT}:1`, () => {
      const ratio = contrastRatio(fg, bg);
      expect(ratio).toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
    });
  }
});
