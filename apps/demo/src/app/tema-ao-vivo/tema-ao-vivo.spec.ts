import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TemaAoVivoComponent } from './tema-ao-vivo';
import { SUGESTOES_COR } from './tema-ao-vivo-paleta';

describe('TemaAoVivoComponent', () => {
  let fixture: ComponentFixture<TemaAoVivoComponent>;
  let component: TemaAoVivoComponent;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TemaAoVivoComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(TemaAoVivoComponent);
    component = fixture.componentInstance;
    host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('mostra as 6 sugestões de cor', () => {
    const botoes = host.querySelectorAll('.swatch-btn');
    expect(botoes.length).toBe(6);
    expect(botoes.length).toBe(SUGESTOES_COR.length);
  });

  it('clicar numa sugestão troca a cor e aplica a variável --md-sys-color-primary no palco', () => {
    const botao = Array.from(host.querySelectorAll<HTMLButtonElement>('.swatch-btn')).find((b) =>
      b.textContent?.includes('Azul'),
    );
    botao?.click();
    fixture.detectChanges();

    const stage = host.querySelector<HTMLElement>('.stage');
    expect(stage?.style.getPropertyValue('--md-sys-color-primary')).toBe(
      SUGESTOES_COR.find((s) => s.nome === 'Azul')!.hex.toLowerCase(),
    );
  });

  it('digitar um hex válido no campo de texto e confirmar com Enter aplica a cor', () => {
    component['aplicarHexDigitado']('#00ACC1');
    fixture.detectChanges();

    expect(component['corEscolhida']()).toBe('#00acc1');
    expect(component['hexInvalido']()).toBe(false);
  });

  it('hex inválido digitado marca erro e NÃO muda a cor aplicada', () => {
    const corAntes = component['corEscolhida']();
    component['aplicarHexDigitado']('não é hex');
    fixture.detectChanges();

    expect(component['hexInvalido']()).toBe(true);
    expect(component['corEscolhida']()).toBe(corAntes);
  });

  it('trocar pra modo escuro aplica a classe "escuro" no palco (claro por padrão)', () => {
    const stage = host.querySelector<HTMLElement>('.stage');
    expect(stage?.classList.contains('escuro')).toBe(false);

    const botaoEscuro = Array.from(host.querySelectorAll<HTMLButtonElement>('.mode-btn')).find(
      (b) => b.textContent?.includes('Escuro'),
    );
    botaoEscuro?.click();
    fixture.detectChanges();

    expect(stage?.classList.contains('escuro')).toBe(true);
  });

  it('cor pálida dispara o aviso de contraste EM TEXTO (role="alert"), cor curada no claro não', () => {
    expect(host.querySelector('[role="alert"]')).toBeNull();

    component['aplicarHexDigitado']('#FFE082');
    fixture.detectChanges();

    const aviso = host.querySelector('[role="alert"]');
    expect(aviso).not.toBeNull();
    expect(aviso?.textContent).toContain('Contraste insuficiente');
    expect(aviso?.textContent).toMatch(/\d\.\d\d:1/);
  });

  it('botão de copiar escreve o código gerado (mesma fonte do preview) no clipboard e anuncia via aria-live', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    await component.copiarCodigo();
    fixture.detectChanges();

    const esperado = component['codigo']();
    expect(writeText).toHaveBeenCalledWith(esperado);
    expect(esperado).toContain(`--md-sys-color-primary: ${component['vars']().primary};`);
    expect(component['copiarAnuncio']()).toContain('copiado');
  });
});
