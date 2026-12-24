import { onColor } from './on-color';

function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('onColor', () => {
  it.each([
    ['#0D1B4C', '#FFFFFF'], // azul escuro
    ['#767676', '#FFFFFF'], // último cinza em que o branco ainda passa
    ['#777777', '#000000'],
    ['#808080', '#000000'],
    ['#FFF59D', '#000000'], // amarelo claro
    ['#fff', '#000000'],
  ])('%s recebe texto %s', (background, expected) => {
    expect(onColor(background)).toBe(expected);
  });

  it('chega a 4,5:1 em qualquer cor (varredura do RGB)', () => {
    let worst = 21;
    for (let r = 0; r <= 255; r += 15)
      for (let g = 0; g <= 255; g += 15)
        for (let b = 0; b <= 255; b += 15) {
          const hex = '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
          worst = Math.min(worst, contrast(hex, onColor(hex) ?? hex));
        }
    expect(worst).toBeGreaterThanOrEqual(4.5);
  });

  it.each(['rgb(0, 0, 0)', 'red', '', '#12345'])('não adivinha para "%s"', (color) => {
    expect(onColor(color)).toBeNull();
  });
});
