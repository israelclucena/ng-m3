import '@material/web/chips/chip-set.js';
import '@material/web/chips/assist-chip.js';
import '@material/web/chips/filter-chip.js';
import '@material/web/chips/input-chip.js';
import '@material/web/chips/suggestion-chip.js';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  input,
  output,
} from '@angular/core';
import type { ChipVariant } from './chip.component';

/** Um chip dentro de um `<iu-chip-set>`. */
export interface ChipSetItem {
  id?: string | number;
  variant?: ChipVariant;
  label: string;
  elevated?: boolean;
  disabled?: boolean;
  selected?: boolean;
  removable?: boolean;
  icon?: string;
  ariaLabel?: string;
}

export interface ChipSetSelectedEvent {
  item: ChipSetItem;
  index: number;
  selected: boolean;
}

export interface ChipSetIndexEvent {
  item: ChipSetItem;
  index: number;
}

/**
 * IU ChipSet — agrupa chips como `<md-chip-set>` espera: cada `md-*-chip`
 * precisa ser filho DIRETO do `<md-chip-set>` para o roving-tabindex (setas
 * ←/→/Home/End) e o `role="toolbar"` do conjunto funcionarem — por isso este
 * componente renderiza os chips nativos a partir de `items`, sem o wrapper
 * `<iu-chip>` no meio (ele quebraria a projeção de slot do Material Web).
 *
 * Usage:
 *   <iu-chip-set [items]="[{variant: 'filter', label: 'Vegetarian', selected: true}]"
 *                (selectedChange)="..." />
 *
 * Para um único chip fora de um conjunto, use `<iu-chip>`.
 */
@Component({
  selector: 'iu-chip-set',
  standalone: true,
  templateUrl: './chip-set.component.html',
  styleUrl: './chip.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ChipSetComponent {
  /** Chips do conjunto, na ordem em que aparecem. */
  items = input<ChipSetItem[]>([]);

  /** aria-label do grupo (recomendado — descreve o que o conjunto representa). */
  ariaLabel = input<string>('');

  /** Emitido quando um chip é clicado. */
  chipClick = output<ChipSetIndexEvent>();

  /** Emitido quando a seleção de um filter chip muda. */
  selectedChange = output<ChipSetSelectedEvent>();

  /** Emitido quando um input chip é removido. */
  removed = output<ChipSetIndexEvent>();

  hostClass(item: ChipSetItem): string {
    const c = ['iu-chip', `iu-chip--${item.variant ?? 'assist'}`];
    if (item.elevated) c.push('iu-chip--elevated');
    if (item.disabled) c.push('iu-chip--disabled');
    if (item.selected) c.push('iu-chip--selected');
    return c.join(' ');
  }

  onClick(item: ChipSetItem, index: number): void {
    if (item.disabled) return;
    this.chipClick.emit({ item, index });
  }

  onSelected(e: Event, item: ChipSetItem, index: number): void {
    const target = e.target as HTMLElement & { selected?: boolean };
    this.selectedChange.emit({ item, index, selected: target.selected ?? false });
  }

  onRemoved(item: ChipSetItem, index: number): void {
    this.removed.emit({ item, index });
  }
}
