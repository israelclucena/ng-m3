import {
  Component,
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA,
  computed,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent, CardComponent, ChipSetComponent, InputComponent, TabsComponent } from 'ng-m3';
import {
  SUGESTOES_COR,
  avaliarContrasteComoTexto,
  gerarVariaveisTema,
  normalizarHex,
} from './tema-ao-vivo-paleta';

type ModoTema = 'light' | 'dark';

/** Gera o bloco de código copiável a partir das MESMAS variáveis que o preview ao vivo aplica — fonte única. */
function gerarCodigo(vars: ReturnType<typeof gerarVariaveisTema>): string {
  return `:root {
  --md-sys-color-primary: ${vars.primary};
  --md-sys-color-on-primary: ${vars.onPrimary};
  --md-sys-color-primary-container: ${vars.primaryContainer};
  --md-sys-color-on-primary-container: ${vars.onPrimaryContainer};
}

/* Como aplicar: cole no seu styles.scss (ou equivalente) — o ng-m3 lê
   estas variáveis CSS diretamente, sem precisar do ThemeService. */`;
}

@Component({
  selector: 'app-tema-ao-vivo',
  standalone: true,
  imports: [RouterLink, ButtonComponent, CardComponent, ChipSetComponent, InputComponent, TabsComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './tema-ao-vivo.html',
  styleUrl: './tema-ao-vivo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TemaAoVivoComponent {
  protected readonly sugestoes = SUGESTOES_COR;
  protected readonly modos: readonly ModoTema[] = ['light', 'dark'];

  protected readonly corEscolhida = signal<string>(SUGESTOES_COR[0].hex);
  protected readonly hexDigitado = signal<string>(SUGESTOES_COR[0].hex);
  protected readonly modo = signal<ModoTema>('light');
  protected readonly hexInvalido = signal(false);
  protected readonly copiado = signal(false);
  protected readonly copiarAnuncio = signal('');

  protected readonly vars = computed(() => gerarVariaveisTema(this.corEscolhida(), this.modo()));
  protected readonly contraste = computed(() =>
    avaliarContrasteComoTexto(this.corEscolhida(), this.modo()),
  );
  protected readonly codigo = computed(() => gerarCodigo(this.vars()));

  escolherSugestao(hex: string): void {
    this.corEscolhida.set(hex);
    this.hexDigitado.set(hex);
    this.hexInvalido.set(false);
  }

  escolherModo(m: ModoTema): void {
    this.modo.set(m);
  }

  aplicarHexDigitado(valor: string): void {
    const normalizado = normalizarHex(valor);
    if (!normalizado) {
      this.hexInvalido.set(true);
      return;
    }
    this.hexInvalido.set(false);
    this.corEscolhida.set(normalizado);
  }

  aplicarHexDoPicker(valor: string): void {
    const normalizado = normalizarHex(valor);
    if (normalizado) {
      this.hexInvalido.set(false);
      this.corEscolhida.set(normalizado);
      this.hexDigitado.set(normalizado);
    }
  }

  async copiarCodigo(): Promise<void> {
    await navigator.clipboard.writeText(this.codigo());
    this.copiado.set(true);
    this.copiarAnuncio.set('Código das variáveis de tema copiado.');
    setTimeout(() => {
      this.copiado.set(false);
      this.copiarAnuncio.set('');
    }, 2000);
  }
}
