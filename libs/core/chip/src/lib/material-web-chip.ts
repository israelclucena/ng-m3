// Registro dos elementos Material Web usados só pelo <iu-chip>/<iu-chip-set> —
// a cópia do ponto de entrada secundário 'ng-m3/chip' para não puxar os ~55
// outros elementos que '../../src/lib/material/material-web' registra para
// 'ng-m3'. Ver libs/core/button/src/lib/material-web-button.ts e
// libs/core/src/lib/material/material-web.ts para a explicação do mecanismo.
import { MdChipSet } from '@material/web/chips/chip-set.js';
import { MdAssistChip } from '@material/web/chips/assist-chip.js';
import { MdFilterChip } from '@material/web/chips/filter-chip.js';
import { MdInputChip } from '@material/web/chips/input-chip.js';
import { MdSuggestionChip } from '@material/web/chips/suggestion-chip.js';

export const CHIP_REGISTERED_ELEMENTS = [
  MdChipSet,
  MdAssistChip,
  MdFilterChip,
  MdInputChip,
  MdSuggestionChip,
] as const;

(globalThis as Record<string, unknown>)['__iuMaterialWebChipRegistered'] =
  CHIP_REGISTERED_ELEMENTS.length;
