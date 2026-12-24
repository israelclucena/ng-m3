/** Canais 0–255 de `#rgb`/`#rrggbb`, ou `null` se não for um desses. */
function channels(color: string): number[] | null {
  let hex = color.trim().replace(/^#/, '');
  if (hex.length === 3) hex = hex.replace(/./g, '$&$&');
  if (!/^[\da-f]{6}$/i.test(hex)) return null;
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

/** Luminância relativa da WCAG. */
function luminance(rgb: number[]): number {
  const [r, g, b] = rgb
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Cor do texto sobre `background`: branco se chegar a 4,5:1, senão preto, que
 * nesse caso sempre passa de 4,6:1. `null` se a cor não for hexadecimal.
 */
export function onColor(background: string): '#FFFFFF' | '#000000' | null {
  const rgb = channels(background);
  if (!rgb) return null;
  return 1.05 / (luminance(rgb) + 0.05) >= 4.5 ? '#FFFFFF' : '#000000';
}

/** `surface-container-highest` do tema escuro base do M3: a superfície mais clara em que o texto pode cair. */
const LIGHTEST_DARK_SURFACE = [0x36, 0x34, 0x3b];

/**
 * Tom de `color` que serve de texto no tema escuro: a mesma cor misturada com o
 * mínimo de branco que chega a 4,5:1 na superfície escura mais clara do M3. Volta
 * igual se já chegar lá ou se não for hexadecimal.
 */
export function darkTone(color: string): string {
  const rgb = channels(color);
  if (!rgb) return color;
  const minimum = 4.5 * (luminance(LIGHTEST_DARK_SURFACE) + 0.05) - 0.05;
  for (let white = 0; white < 100; white++) {
    const tone = rgb.map((v) => Math.round(v + ((255 - v) * white) / 100));
    if (luminance(tone) < minimum) continue;
    if (white === 0) return color;
    return `#${tone.map((v) => v.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
  }
  return '#FFFFFF';
}
