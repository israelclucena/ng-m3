// Registro dos elementos Material Web usados só pelo <iu-input> — a cópia do
// ponto de entrada secundário 'ng-m3/input' para não puxar os ~59 outros
// elementos que '../../src/lib/material/material-web' registra para 'ng-m3'.
// Ver libs/core/button/src/lib/material-web-button.ts e
// libs/core/src/lib/material/material-web.ts para a explicação do mecanismo.
import { MdOutlinedTextField } from '@material/web/textfield/outlined-text-field.js';
import { MdFilledTextField } from '@material/web/textfield/filled-text-field.js';
import { MdIcon } from '@material/web/icon/icon.js';
import { MdIconButton } from '@material/web/iconbutton/icon-button.js';

export const INPUT_REGISTERED_ELEMENTS = [
  MdOutlinedTextField,
  MdFilledTextField,
  MdIcon,
  MdIconButton,
] as const;

(globalThis as Record<string, unknown>)['__iuMaterialWebInputRegistered'] =
  INPUT_REGISTERED_ELEMENTS.length;
