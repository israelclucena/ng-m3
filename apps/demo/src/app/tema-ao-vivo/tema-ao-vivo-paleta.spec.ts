import {
  SUGESTOES_COR,
  ajustarLuminosidade,
  avaliarContrasteComoTexto,
  gerarVariaveisTema,
  melhorTextoSobre,
  normalizarHex,
  razaoContraste,
} from './tema-ao-vivo-paleta';

describe('tema-ao-vivo-paleta', () => {
  describe('normalizarHex', () => {
    it('aceita #rrggbb e normaliza caixa', () => {
      expect(normalizarHex('#1565C0')).toBe('#1565c0');
    });

    it('expande #rgb pra #rrggbb', () => {
      expect(normalizarHex('#abc')).toBe('#aabbcc');
    });

    it('rejeita formato inválido', () => {
      expect(normalizarHex('azul')).toBeNull();
      expect(normalizarHex('#12345')).toBeNull();
      expect(normalizarHex('1565C0')).toBeNull();
    });
  });

  describe('razaoContraste — valores conhecidos WCAG', () => {
    it('preto sobre branco é 21:1', () => {
      expect(razaoContraste('#000000', '#ffffff')).toBeCloseTo(21, 0);
    });

    it('cor idêntica é 1:1', () => {
      expect(razaoContraste('#1565c0', '#1565c0')).toBeCloseTo(1, 1);
    });

    it('é simétrica independente da ordem dos argumentos', () => {
      expect(razaoContraste('#1565c0', '#fffbfe')).toBeCloseTo(
        razaoContraste('#fffbfe', '#1565c0'),
        5,
      );
    });
  });

  describe('melhorTextoSobre', () => {
    it('escolhe branco sobre fundo escuro', () => {
      expect(melhorTextoSobre('#1565c0').cor).toBe('#ffffff');
    });

    it('escolhe preto sobre fundo claro', () => {
      expect(melhorTextoSobre('#fdf0ff').cor).toBe('#000000');
    });

    it('a escolha sempre atinge AA (4.5:1) — prova pra qualquer cor das 6 sugestões', () => {
      for (const { hex } of SUGESTOES_COR) {
        expect(melhorTextoSobre(hex).razao).toBeGreaterThanOrEqual(4.5);
      }
    });
  });

  describe('ajustarLuminosidade', () => {
    it('clareia uma cor escura — mais contraste contra preto depois', () => {
      const depois = razaoContraste(ajustarLuminosidade('#1565c0', 40), '#000000');
      const antes = razaoContraste('#1565c0', '#000000');
      expect(depois).toBeGreaterThan(antes);
    });

    it('fica dentro do intervalo hex válido mesmo em deltas extremos', () => {
      expect(ajustarLuminosidade('#1565c0', 200)).toMatch(/^#[0-9a-f]{6}$/);
      expect(ajustarLuminosidade('#1565c0', -200)).toMatch(/^#[0-9a-f]{6}$/);
    });
  });

  describe('gerarVariaveisTema', () => {
    it('onPrimary e onPrimaryContainer sempre atendem AA, claro e escuro, pras 6 sugestões', () => {
      for (const { hex } of SUGESTOES_COR) {
        for (const modo of ['light', 'dark'] as const) {
          const vars = gerarVariaveisTema(hex, modo);
          expect(razaoContraste(vars.onPrimary, vars.primary)).toBeGreaterThanOrEqual(4.5);
          expect(razaoContraste(vars.onPrimaryContainer, vars.primaryContainer)).toBeGreaterThanOrEqual(4.5);
        }
      }
    });

    it('container claro é mais claro que o primary; container escuro é mais escuro', () => {
      const claro = gerarVariaveisTema('#1565c0', 'light');
      const escuro = gerarVariaveisTema('#1565c0', 'dark');
      expect(razaoContraste(claro.primaryContainer, '#ffffff')).toBeLessThan(
        razaoContraste(claro.primary, '#ffffff'),
      );
      expect(razaoContraste(escuro.primaryContainer, '#000000')).toBeLessThan(
        razaoContraste(escuro.primary, '#000000'),
      );
    });
  });

  describe('avaliarContrasteComoTexto', () => {
    it('dispara aviso pra uma cor pálida usada como texto', () => {
      const avaliacao = avaliarContrasteComoTexto('#ffe082', 'light');
      expect(avaliacao.atendeAA).toBe(false);
      expect(avaliacao.razao).toBeLessThan(4.5);
    });

    it('não dispara aviso pras 6 sugestões curadas no modo claro (o modo inicial da página)', () => {
      for (const { hex } of SUGESTOES_COR) {
        expect(avaliarContrasteComoTexto(hex, 'light').atendeAA).toBe(true);
      }
    });

    it('nenhuma cor sólida passa AA como texto nos dois temas ao mesmo tempo — prova matemática: a superfície clara (~L0.96) e a escura (~L0.01) exigem faixas de luminância opostas e sem interseção', () => {
      for (const { hex } of SUGESTOES_COR) {
        const claro = avaliarContrasteComoTexto(hex, 'light').atendeAA;
        const escuro = avaliarContrasteComoTexto(hex, 'dark').atendeAA;
        expect(claro && escuro).toBe(false);
      }
    });
  });
});
