/**
 * Confere WCAG 2.1 contraste AA (texto normal ≥ 4.5:1) para os pares
 * texto/fundo usados em theme-guide.scss, nos dois temas. Valores aqui
 * têm de bater com os hex escritos em theme-guide.scss e em
 * apps/demo/src/styles.scss (:root.dark-theme) — se um mudar sem o outro,
 * este teste fica vermelho.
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

describe('theme-guide — contraste AA (claro e escuro)', () => {
  const pairs = [
    { name: 'claro: corpo (.theme-guide)', fg: '#1d1b20', bg: '#fffbfe' },
    { name: 'claro: subtitle/state/back-link/inline-link (on-surface-variant)', fg: '#49454f', bg: '#fffbfe' },
    { name: 'claro: bloco de código (on-surface sobre surface-container-high)', fg: '#1d1b20', bg: '#ece6f0' },
    { name: 'escuro: corpo (.theme-guide)', fg: '#e6e0e9', bg: '#141218' },
    { name: 'escuro: subtitle/state/back-link/inline-link (on-surface-variant)', fg: '#cac4d0', bg: '#141218' },
    { name: 'escuro: bloco de código (on-surface sobre surface-container-high)', fg: '#e6e0e9', bg: '#2b2930' },
    { name: 'claro: botão ativo (on-surface sobre surface-container)', fg: '#1d1b20', bg: '#f3edf7' },
    { name: 'escuro: botão ativo (on-surface sobre surface-container)', fg: '#e6e0e9', bg: '#211f26' },
  ];

  for (const { name, fg, bg } of pairs) {
    it(`${name}: ${fg} sobre ${bg} ≥ ${AA_NORMAL_TEXT}:1`, () => {
      const ratio = contrastRatio(fg, bg);
      expect(ratio).toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
    });
  }
});
