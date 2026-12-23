/**
 * Geração de tema M3 a partir de UMA cor base, sem biblioteca nova:
 * conversão hex↔HSL própria + contraste WCAG (mesma fórmula de
 * theme-guide-contrast.spec.ts) para derivar on-primary/-container sempre
 * acessíveis e para avisar quando a cor escolhida, usada como TEXTO sobre
 * a superfície, não atinge AA — a única situação que este algoritmo não
 * corrige sozinho (texto sobre fundo sólido primary/primary-container
 * sempre escolhe preto ou branco, o que garante ≥4,5:1 — ver prova no
 * eval.sh do card).
 */

export interface Rgb {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

export interface Hsl {
  readonly h: number;
  readonly s: number;
  readonly l: number;
}

export interface VariaveisTema {
  readonly primary: string;
  readonly onPrimary: string;
  readonly primaryContainer: string;
  readonly onPrimaryContainer: string;
}

export interface SugestaoCor {
  readonly nome: string;
  readonly hex: string;
}

/**
 * 6 sugestões curadas — escuras o bastante para passar AA (4.5:1) como
 * TEXTO sobre a superfície clara (#fffbfe). Nenhuma cor sólida passa como
 * texto nos dois temas ao mesmo tempo (prova matemática no .spec: o
 * mesmo tom não pode ter luminância baixa o bastante pro contraste contra
 * preto E alta o bastante pro contraste contra branco) — por isso, no
 * modo escuro, o aviso de contraste é esperado e real, não um bug; a
 * mensagem do aviso já orienta a usar a cor só em fundos sólidos
 * (botão/chip), onde on-primary/-container são computados e sempre AA.
 */
export const SUGESTOES_COR: readonly SugestaoCor[] = [
  { nome: 'Roxo', hex: '#5B3F9E' },
  { nome: 'Azul', hex: '#0D47A1' },
  { nome: 'Verde', hex: '#1B5E20' },
  { nome: 'Laranja', hex: '#BF360C' },
  { nome: 'Magenta', hex: '#880E4F' },
  { nome: 'Teal', hex: '#004D40' },
];

/** Superfícies base já auditadas (mesmos valores de styles.scss/theme-guide-contrast.spec.ts). */
const SURFACE_POR_MODO: Record<'light' | 'dark', string> = {
  light: '#fffbfe',
  dark: '#141218',
};

const LIMIAR_AA_TEXTO_NORMAL = 4.5;

/** Valida e normaliza `#rgb`/`#rrggbb` (qualquer caixa); `null` se inválido. */
export function normalizarHex(valor: string): string | null {
  const v = valor.trim();
  if (/^#[0-9a-fA-F]{3}$/.test(v)) {
    const [, r, g, b] = v;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  if (/^#[0-9a-fA-F]{6}$/.test(v)) {
    return v.toLowerCase();
  }
  return null;
}

export function hexParaRgb(hex: string): Rgb {
  const n = parseInt(hex.replace('#', ''), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbParaHex({ r, g, b }: Rgb): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function rgbParaHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: l * 100 };

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  switch (max) {
    case rn:
      h = (gn - bn) / d + (gn < bn ? 6 : 0);
      break;
    case gn:
      h = (bn - rn) / d + 2;
      break;
    default:
      h = (rn - gn) / d + 4;
  }
  return { h: (h / 6) * 360, s: s * 100, l: l * 100 };
}

export function hslParaRgb({ h, s, l }: Hsl): Rgb {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = s / 100;
  const ln = l / 100;
  if (sn === 0) {
    const v = ln * 255;
    return { r: v, g: v, b: v };
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hue2rgb = (t0: number): number => {
    let t = t0;
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return {
    r: hue2rgb(hn + 1 / 3) * 255,
    g: hue2rgb(hn) * 255,
    b: hue2rgb(hn - 1 / 3) * 255,
  };
}

/** Desloca a luminosidade HSL em `delta` pontos percentuais (-100..100), com clamp. */
export function ajustarLuminosidade(hex: string, delta: number): string {
  const hsl = rgbParaHsl(hexParaRgb(hex));
  const l = Math.max(0, Math.min(100, hsl.l + delta));
  return rgbParaHex(hslParaRgb({ ...hsl, l }));
}

function canalLinear(c: number): number {
  const cn = c / 255;
  return cn <= 0.03928 ? cn / 12.92 : Math.pow((cn + 0.055) / 1.055, 2.4);
}

/** Luminância relativa WCAG de uma cor hex. */
export function luminanciaRelativa(hex: string): number {
  const { r, g, b } = hexParaRgb(hex);
  const [rl, gl, bl] = [r, g, b].map(canalLinear);
  return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
}

/** Razão de contraste WCAG entre duas cores hex (1:1 a 21:1). */
export function razaoContraste(hexA: string, hexB: string): number {
  const la = luminanciaRelativa(hexA);
  const lb = luminanciaRelativa(hexB);
  const [clara, escura] = la > lb ? [la, lb] : [lb, la];
  return (clara + 0.05) / (escura + 0.05);
}

/** Preto ou branco — o que render melhor contraste sobre `bg`. Sempre ≥4,5:1 (prova matemática no eval). */
export function melhorTextoSobre(bg: string): { cor: string; razao: number } {
  const ratioPreto = razaoContraste('#000000', bg);
  const ratioBranco = razaoContraste('#ffffff', bg);
  return ratioPreto >= ratioBranco
    ? { cor: '#000000', razao: ratioPreto }
    : { cor: '#ffffff', razao: ratioBranco };
}

/** Deslocamento de luminosidade pro tom "container" — tint claro no tema claro, tom abafado no escuro. */
function deltaContainer(modo: 'light' | 'dark'): number {
  return modo === 'dark' ? -28 : 38;
}

/** Variáveis `--md-sys-color-*` derivadas de UMA cor base — fonte única usada tanto no preview ao vivo quanto no bloco de código copiável. */
export function gerarVariaveisTema(corBase: string, modo: 'light' | 'dark'): VariaveisTema {
  const primary = corBase.toLowerCase();
  const onPrimary = melhorTextoSobre(primary).cor;
  const primaryContainer = ajustarLuminosidade(primary, deltaContainer(modo));
  const onPrimaryContainer = melhorTextoSobre(primaryContainer).cor;
  return { primary, onPrimary, primaryContainer, onPrimaryContainer };
}

export interface AvaliacaoContrasteTexto {
  readonly razao: number;
  readonly atendeAA: boolean;
  readonly fundo: string;
}

/** Contraste da cor escolhida usada como TEXTO sobre a superfície do modo atual — único caso que pode falhar AA. */
export function avaliarContrasteComoTexto(corBase: string, modo: 'light' | 'dark'): AvaliacaoContrasteTexto {
  const fundo = SURFACE_POR_MODO[modo];
  const razao = razaoContraste(corBase, fundo);
  return { razao, atendeAA: razao >= LIMIAR_AA_TEXTO_NORMAL, fundo };
}
