import { TestBed } from '@angular/core/testing';
import { THEME_PALETTES, ThemeService, type ThemeMode } from './theme.service';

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

interface FakeMediaQueryList {
  matches: boolean;
  addEventListener: jest.Mock;
  _trigger: (matches: boolean) => void;
}

describe('ThemeService', () => {
  let storage: Record<string, string>;
  let originalMatchMedia: typeof window.matchMedia;
  let mq: FakeMediaQueryList;

  const makeFakeMq = (matches: boolean): FakeMediaQueryList => {
    let listener: ((e: { matches: boolean }) => void) | undefined;
    const fake: FakeMediaQueryList = {
      matches,
      addEventListener: jest.fn((_evt: string, cb: (e: { matches: boolean }) => void) => {
        listener = cb;
      }),
      _trigger: (m: boolean) => {
        fake.matches = m;
        listener?.({ matches: m });
      },
    };
    return fake;
  };

  beforeEach(() => {
    storage = {};
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation((k) => storage[k] ?? null);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation((k, v) => {
      storage[k] = String(v);
    });

    originalMatchMedia = window.matchMedia;
    mq = makeFakeMq(false);
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: jest.fn(() => mq as unknown as MediaQueryList),
    });

    // Each test gets a fresh class instance — clear any prior CSS state on :root
    document.documentElement.className = '';
    document.documentElement.removeAttribute('style');
  });

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    });
    jest.restoreAllMocks();
  });

  const createService = (): ThemeService => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const svc = TestBed.inject(ThemeService);
    // Flush the constructor effect()
    TestBed.tick();
    return svc;
  };

  it('defaults to system mode and lisboaRent palette when storage is empty', () => {
    const service = createService();
    expect(service.mode()).toBe('system');
    expect(service.paletteKey()).toBe('lisboaRent');
    expect(service.palette()).toBe(THEME_PALETTES['lisboaRent']);
  });

  it('isDark reflects system preference when mode is system', () => {
    mq = makeFakeMq(true);
    (window.matchMedia as jest.Mock).mockReturnValue(mq);
    const service = createService();
    expect(service.mode()).toBe('system');
    expect(service.isDark()).toBe(true);
  });

  it('isDark is true when mode is dark regardless of system preference', () => {
    const service = createService();
    service.setMode('dark');
    expect(service.isDark()).toBe(true);
  });

  it('isDark is false when mode is light regardless of system preference', () => {
    mq = makeFakeMq(true);
    (window.matchMedia as jest.Mock).mockReturnValue(mq);
    const service = createService();
    service.setMode('light');
    expect(service.isDark()).toBe(false);
  });

  it('setMode persists to localStorage', () => {
    const service = createService();
    service.setMode('dark');
    expect(storage['m3-theme']).toBe('dark');
  });

  it('loads persisted mode from localStorage on construction', () => {
    storage['m3-theme'] = 'dark';
    storage['m3-palette'] = 'ocean';
    const service = createService();
    expect(service.mode()).toBe('dark');
    expect(service.paletteKey()).toBe('ocean');
  });

  it('toggleMode cycles light → dark → system → light', () => {
    const service = createService();
    service.setMode('light');
    const seen: ThemeMode[] = [];
    for (let i = 0; i < 4; i++) {
      service.toggleMode();
      seen.push(service.mode());
    }
    expect(seen).toEqual(['dark', 'system', 'light', 'dark']);
  });

  it('setPalette accepts known keys and ignores unknown ones', () => {
    const service = createService();
    service.setPalette('ocean');
    expect(service.paletteKey()).toBe('ocean');
    expect(storage['m3-palette']).toBe('ocean');

    service.setPalette('does-not-exist');
    expect(service.paletteKey()).toBe('ocean');
  });

  it('palette signal falls back to default when key is corrupted post-hoc', () => {
    const service = createService();
    // Force an unknown key as if data was tampered — the computed should fall back
    (service as unknown as { _paletteKey: { set: (k: string) => void } })
      ._paletteKey.set('ghost');
    expect(service.palette()).toBe(THEME_PALETTES['default']);
  });

  it('availablePalettes exposes all built-in palettes with a key field', () => {
    const service = createService();
    const keys = service.availablePalettes.map(p => p.key).sort();
    expect(keys).toEqual(['default', 'forest', 'lisboaRent', 'ocean', 'sunset']);
    for (const p of service.availablePalettes) {
      expect(p.primary).toMatch(/^#[0-9A-F]{6}$/i);
    }
  });

  it('applies dark-theme class and palette CSS vars to :root', () => {
    const service = createService();
    service.setMode('dark');
    service.setPalette('forest');
    TestBed.tick();

    const root = document.documentElement;
    expect(root.classList.contains('dark-theme')).toBe(true);
    expect(root.style.getPropertyValue('--md-sys-color-primary')).toBe('#75A978');
    expect(root.style.getPropertyValue('--iu-brand-primary')).toBe(THEME_PALETTES['forest'].primary);

    service.setMode('light');
    TestBed.tick();
    expect(root.style.getPropertyValue('--md-sys-color-primary')).toBe(THEME_PALETTES['forest'].primary);
    expect(root.style.getPropertyValue('--md-sys-color-secondary')).toBe(THEME_PALETTES['forest'].secondary);
    expect(root.style.getPropertyValue('--md-sys-color-tertiary')).toBe(THEME_PALETTES['forest'].tertiary);
    expect(root.style.getPropertyValue('--iu-brand-primary')).toBe('');
    expect(root.style.getPropertyValue('--iu-on-brand-primary')).toBe('');
  });

  describe('cor do texto sobre a cor da marca', () => {
    const hard = {
      name: 'Hard',
      primary: '#FFF59D', // amarelo claro
      secondary: '#808080', // cinza médio
      tertiary: '#0D1B4C', // azul escuro
    };
    const value = (name: string) =>
      document.documentElement.style.getPropertyValue(`--md-sys-color-${name}`);

    afterEach(() => {
      delete THEME_PALETTES['hard'];
    });

    it.each(['light', 'dark'] as const)('%s: todas as paletas chegam a 4,5:1', (mode) => {
      THEME_PALETTES['hard'] = hard;
      const service = createService();
      service.setMode(mode);
      for (const key of Object.keys(THEME_PALETTES)) {
        service.setPalette(key);
        TestBed.tick();
        for (const role of ['primary', 'secondary', 'tertiary'] as const) {
          if (mode === 'light') expect(value(role)).toBe(THEME_PALETTES[key][role]);
          expect(contrast(value(role), value(`on-${role}`))).toBeGreaterThanOrEqual(4.5);
        }
      }
    });

    it('escuro: a cor da marca chega a 4,5:1 como texto nas superfícies do M3', () => {
      THEME_PALETTES['hard'] = hard;
      const service = createService();
      service.setMode('dark');
      for (const key of Object.keys(THEME_PALETTES)) {
        service.setPalette(key);
        TestBed.tick();
        for (const role of ['primary', 'secondary', 'tertiary'] as const) {
          for (const surface of ['#0F0D13', '#141218', '#211F26', '#2B2930', '#36343B']) {
            expect(contrast(value(role), surface)).toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    });

    it('escuro: o preenchimento guarda a cor exata da marca, com texto a 4,5:1', () => {
      const service = createService();
      service.setMode('dark');
      for (const key of Object.keys(THEME_PALETTES)) {
        service.setPalette(key);
        TestBed.tick();
        const fill = document.documentElement.style.getPropertyValue('--iu-brand-primary');
        const text = document.documentElement.style.getPropertyValue('--iu-on-brand-primary');
        expect(fill).toBe(THEME_PALETTES[key].primary);
        expect(contrast(fill, text)).toBeGreaterThanOrEqual(4.5);
      }
    });

    it('escuro: cor que já se lê não muda e dispensa a cópia para o preenchimento', () => {
      THEME_PALETTES['hard'] = hard;
      const service = createService();
      service.setMode('dark');
      service.setPalette('forest');
      TestBed.tick();
      service.setPalette('hard');
      TestBed.tick();
      expect(value('primary')).toBe(hard.primary);
      expect(document.documentElement.style.getPropertyValue('--iu-brand-primary')).toBe('');
    });

    it('cor que não é hexadecimal deixa valer o on-* da página', () => {
      const service = createService();
      expect(value('on-primary')).toBe('#FFFFFF');
      THEME_PALETTES['hard'] = { ...hard, primary: 'rebeccapurple' };
      service.setPalette('hard');
      TestBed.tick();
      expect(value('primary')).toBe('rebeccapurple');
      expect(value('on-primary')).toBe('');
    });
  });

  it('removes dark-theme class when switching back to light mode', () => {
    const service = createService();
    service.setMode('dark');
    TestBed.tick();
    expect(document.documentElement.classList.contains('dark-theme')).toBe(true);
    service.setMode('light');
    TestBed.tick();
    expect(document.documentElement.classList.contains('dark-theme')).toBe(false);
  });

  it('reacts to system preference change while in system mode', () => {
    const service = createService();
    expect(service.isDark()).toBe(false);
    mq._trigger(true);
    expect(service.isDark()).toBe(true);
    mq._trigger(false);
    expect(service.isDark()).toBe(false);
  });

  describe('M3 Expressive variant', () => {
    it('defaults to disabled with no expressive class or vars on :root', () => {
      const service = createService();
      expect(service.expressive()).toBe(false);
      const root = document.documentElement;
      expect(root.classList.contains('expressive-theme')).toBe(false);
      expect(root.style.getPropertyValue('--md-sys-shape-corner-large')).toBe('');
    });

    it('setExpressive(true) applies the expressive class and shape/motion vars', () => {
      const service = createService();
      service.setExpressive(true);
      TestBed.tick();
      const root = document.documentElement;
      expect(service.expressive()).toBe(true);
      expect(root.classList.contains('expressive-theme')).toBe(true);
      expect(root.style.getPropertyValue('--md-sys-shape-corner-large')).toBe('20px');
      expect(root.style.getPropertyValue('--md-sys-shape-corner-extra-large')).toBe('32px');
      expect(root.style.getPropertyValue('--md-sys-motion-easing-emphasized')).toContain('cubic-bezier');
    });

    it('disabling expressive removes the class and clears the vars', () => {
      const service = createService();
      service.setExpressive(true);
      TestBed.tick();
      service.setExpressive(false);
      TestBed.tick();
      const root = document.documentElement;
      expect(root.classList.contains('expressive-theme')).toBe(false);
      expect(root.style.getPropertyValue('--md-sys-shape-corner-large')).toBe('');
    });

    it('toggleExpressive flips and persists the flag', () => {
      const service = createService();
      service.toggleExpressive();
      expect(service.expressive()).toBe(true);
      expect(storage['m3-expressive']).toBe('true');
      service.toggleExpressive();
      expect(service.expressive()).toBe(false);
      expect(storage['m3-expressive']).toBe('false');
    });

    it('loads persisted expressive flag on construction', () => {
      storage['m3-expressive'] = 'true';
      const service = createService();
      expect(service.expressive()).toBe(true);
    });
  });
});
