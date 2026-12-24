import { THEME_PALETTES } from '../services/theme.service';
import { statusTone } from '../utils/status-tone';
import { EXPRESSIVE_PALETTES } from './expressive.tokens';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const AA_TEXT = 4.5;
const SURFACES = ['#FEF7FF', '#F3EDF7'];

describe('contraste das cores fixas da biblioteca', () => {
  it('o cálculo bate com os extremos conhecidos', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrast('#767676', '#FFFFFF')).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrast('#777777', '#FFFFFF')).toBeLessThan(AA_TEXT);
  });

  it.each(['#F9A825', '#E65100', '#388E3C', '#1976D2', '#D32F2F', '#7B1FA2', '#9e9e9e'])(
    'selo de estado %s: texto sobre o container',
    (color) => {
      const tone = statusTone(color);
      expect(contrast(tone.onContainer, tone.container)).toBeGreaterThanOrEqual(AA_TEXT);
    },
  );

  it('cor de estado não diferencia maiúsculas e a desconhecida cai no neutro', () => {
    expect(statusTone('#e65100')).toEqual(statusTone('#E65100'));
    expect(statusTone('#123456')).toEqual(statusTone('#9e9e9e'));
  });

  it.each(Object.entries(THEME_PALETTES))('paleta %s: branco sobre as cores de marca', (_key, p) => {
    for (const color of [p.primary, p.secondary, p.tertiary]) {
      expect(contrast('#FFFFFF', color)).toBeGreaterThanOrEqual(AA_TEXT);
    }
  });

  it.each(Object.entries(EXPRESSIVE_PALETTES))('paleta expressiva %s: rótulo e texto', (_key, p) => {
    // O botão preenchido vai do primary ao tertiary com rótulo branco.
    expect(contrast('#FFFFFF', p.primary)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrast('#FFFFFF', p.tertiary)).toBeGreaterThanOrEqual(AA_TEXT);
    for (const surface of SURFACES) {
      expect(contrast(p.primaryText ?? p.primary, surface)).toBeGreaterThanOrEqual(AA_TEXT);
    }
  });
});
