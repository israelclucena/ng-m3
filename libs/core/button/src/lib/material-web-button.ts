// Registro dos elementos Material Web usados só pelo <iu-button> — a cópia do
// ponto de entrada secundário 'ng-m3/button' para não puxar os ~60 outros
// elementos que '../../src/lib/material/material-web' registra para 'ng-m3'.
//
// Referenciar cada classe (em vez de um bare import) é necessário: o
// @material/web registra cada elemento via um decorator legado
// (`MdFoo = __decorate([customElement('md-foo')], MdFoo)`); um bare import
// cujo binding exportado nunca é lido é removido pelo otimizador de produção
// do esbuild, e `customElements.define()` nunca roda. Ver
// libs/core/src/lib/material/material-web.ts para a explicação original.
import { MdElevatedButton } from '@material/web/button/elevated-button.js';
import { MdFilledButton } from '@material/web/button/filled-button.js';
import { MdFilledTonalButton } from '@material/web/button/filled-tonal-button.js';
import { MdOutlinedButton } from '@material/web/button/outlined-button.js';
import { MdTextButton } from '@material/web/button/text-button.js';
import { MdIcon } from '@material/web/icon/icon.js';

export const BUTTON_REGISTERED_ELEMENTS = [
  MdElevatedButton,
  MdFilledButton,
  MdFilledTonalButton,
  MdOutlinedButton,
  MdTextButton,
  MdIcon,
] as const;

(globalThis as Record<string, unknown>)['__iuMaterialWebButtonRegistered'] =
  BUTTON_REGISTERED_ELEMENTS.length;
