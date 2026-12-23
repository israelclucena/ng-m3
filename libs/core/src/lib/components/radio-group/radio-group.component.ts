import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import type { ValidationError } from '@angular/forms/signals';

let nextRadioGroupId = 0;

/**
 * IU Radio Group — groups `iu-radio` options under a single bound value.
 *
 * `iu-radio`'s own `value` input is the option's static value (what native
 * `<input type="radio">` would carry), so it can't also stand for "the
 * field's current value" required by Signal Forms' `FormValueControl`.
 * `iu-radio-group` owns that one shared value instead: each projected
 * `iu-radio` reads it via DI to compute its own checked state and reports
 * clicks back through `select()`.
 *
 * `@material/web`'s `md-radio` groups siblings for Tab/arrow-key navigation
 * by matching their `name` attribute (see `SingleSelectionController`), so
 * every `iu-radio` in the group needs the *same* `name` — `name` below is
 * generated once per group and read by each projected `iu-radio` via DI,
 * instead of requiring the caller to repeat a `name` on every option.
 *
 * Usage:
 *   <iu-radio-group [formField]="f.cor" ariaLabel="Cor">
 *     <iu-radio value="red" label="Red"></iu-radio>
 *     <iu-radio value="blue" label="Blue"></iu-radio>
 *   </iu-radio-group>
 */
@Component({
  selector: 'iu-radio-group',
  standalone: true,
  templateUrl: './radio-group.component.html',
  styleUrl: './radio-group.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class RadioGroupComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Shared by every projected `iu-radio`'s `md-radio[name]` for native grouping. */
  readonly name = `iu-radio-group-${++nextRadioGroupId}`;

  /** Id da mensagem de erro, apontada pelo `aria-describedby` do grupo. */
  protected readonly errorId = `${this.name}-error`;

  // --- Inputs ---
  ariaLabel = input<string>('');
  ariaLabelledby = input<string>('');

  // --- FormValueControl contract ---
  value = model<string>('');
  disabled = input<boolean>(false);
  touched = input<boolean>(false);
  invalid = input<boolean>(false);
  errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  touch = output<void>();

  // --- Derived ---
  showError = computed(() => this.touched() && this.invalid());
  firstErrorMessage = computed(() => this.errors()[0]?.message ?? '');

  /** Called by a projected `iu-radio` when the user selects it. */
  select(optionValue: string): void {
    this.value.set(optionValue);
  }

  /** Called by a projected `iu-radio` on blur, to mark the field as touched. */
  markTouched(): void {
    this.touch.emit();
  }

  /**
   * Leva o foco à opção marcada ou, sem nenhuma, à primeira habilitada — usado
   * pelo Signal Forms (`focusBoundControl()`).
   */
  focus(options?: FocusOptions): void {
    const radios = Array.from(
      this.host.nativeElement.querySelectorAll<HTMLElement & { checked: boolean; disabled: boolean }>('md-radio'),
    ).filter((radio) => !radio.disabled);
    (radios.find((radio) => radio.checked) ?? radios[0])?.focus(options);
  }
}
