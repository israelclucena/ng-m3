// Registro do único elemento Material Web usado pela <iu-data-table>: a caixa
// de seleção. A classe é referenciada, em vez de importada só pelo efeito
// colateral, porque o otimizador de produção descarta o import sem uso e
// `customElements.define()` nunca roda (ver
// libs/core/src/lib/material/material-web.ts).
import { MdCheckbox } from '@material/web/checkbox/checkbox.js';

export const DATA_TABLE_REGISTERED_ELEMENTS = [MdCheckbox] as const;

(globalThis as Record<string, unknown>)['__iuMaterialWebDataTableRegistered'] =
  DATA_TABLE_REGISTERED_ELEMENTS.length;
