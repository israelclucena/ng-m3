import '@material/web/switch/switch.js';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import type { ValidationError } from '@angular/forms/signals';

/**
 * IU Switch — Angular wrapper over @material/web md-switch.
 *
 * M3 spec: 52×32px track, 28px handle selected / 16px unselected.
 *
 * Usage:
 *   <iu-switch label="Dark mode" [selected]="true"></iu-switch>
 *   <iu-switch [icons]="true" label="Notifications"></iu-switch>
 *   <iu-switch [formField]="f.ativo" label="Ativo"></iu-switch>
 *
 * Implements Signal Forms' `FormCheckboxControl` contract via `checked`
 * (a `model()`), kept in sync with the legacy `selected` input so existing
 * `[selected]`/`(change)` usage keeps working unchanged.
 */
@Component({
  selector: 'iu-switch',
  standalone: true,
  templateUrl: './switch.component.html',
  styleUrl: './switch.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SwitchComponent {
  private readonly el = inject(ElementRef<HTMLElement>);

  // --- Inputs ---
  /** @deprecated use [formField] or [checked] — kept for backward compat. */
  selected = input<boolean | undefined>(undefined);
  disabled = input<boolean>(false);
  icons = input<boolean>(false);
  label = input<string>('');
  ariaLabel = input<string>('');

  // --- FormCheckboxControl contract ---
  checked = model<boolean>(false);
  touched = input<boolean>(false);
  invalid = input<boolean>(false);
  errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  touch = output<void>();

  // --- Outputs ---
  // eslint-disable-next-line @angular-eslint/no-output-native -- `change` é API pública; renomear quebra quem já usa `(change)`
  change = output<boolean>();

  // --- Derived ---
  showError = computed(() => this.touched() && this.invalid());
  firstErrorMessage = computed(() => this.errors()[0]?.message ?? '');

  constructor() {
    effect(() => {
      const legacy = this.selected();
      if (legacy !== undefined) this.checked.set(legacy);
    });
  }

  onChange(event: Event): void {
    // O evento nativo borbulharia até o host e chegaria a quem usa `(change)`.
    event.stopPropagation();
    const target = event.target as HTMLInputElement & { selected: boolean };
    this.checked.set(target.selected);
    this.change.emit(target.selected);
  }

  onBlur(): void {
    this.touch.emit();
  }
}
