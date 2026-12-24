/** Luminância relativa da WCAG para `#rgb`/`#rrggbb`, ou `null` se não for um desses. */
function luminance(color: string): number | null {
  let hex = color.trim().replace(/^#/, '');
  if (hex.length === 3) hex = hex.replace(/./g, '$&$&');
  if (!/^[\da-f]{6}$/i.test(hex)) return null;
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Cor do texto sobre `background`: branco se chegar a 4,5:1, senão preto, que
 * nesse caso sempre passa de 4,6:1. `null` se a cor não for hexadecimal.
 */
export function onColor(background: string): '#FFFFFF' | '#000000' | null {
  const l = luminance(background);
  if (l === null) return null;
  return 1.05 / (l + 0.05) >= 4.5 ? '#FFFFFF' : '#000000';
}
