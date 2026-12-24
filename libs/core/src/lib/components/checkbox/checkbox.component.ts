import '@material/web/checkbox/checkbox.js';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import type { ValidationError } from '@angular/forms/signals';
import { ɵsubmitFormOnEnter } from 'ng-m3/input';
import { linkErrorToControl } from '../../utils/control-error';

/**
 * IU Checkbox — Angular wrapper over @material/web md-checkbox.
 *
 * M3 spec: 18×18px icon, 48×48px touch target, corner radius 2px.
 *
 * Usage:
 *   <iu-checkbox label="Accept terms" [checked]="true"></iu-checkbox>
 *   <iu-checkbox [indeterminate]="true"></iu-checkbox>
 *   <iu-checkbox [formField]="f.aceito" label="Accept terms"></iu-checkbox>
 *
 * Implements Signal Forms' `FormCheckboxControl` contract: `checked` is a
 * `model()`, so `[formField]` keeps it, `disabled` and `invalid`/`touched`
 * in sync with the bound field, and calls `touch()` on blur.
 */
@Component({
  selector: 'iu-checkbox',
  standalone: true,
  templateUrl: './checkbox.component.html',
  styleUrl: './checkbox.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: { '[attr.aria-disabled]': "disabled() ? 'true' : null" },
})
export class CheckboxComponent {
  private readonly control = viewChild<ElementRef<HTMLElement>>('control');

  /** Enter submits the surrounding form, as in the native control. */
  protected readonly submitOnEnter = ɵsubmitFormOnEnter;

  // --- Inputs ---
  indeterminate = input<boolean>(false);
  disabled = input<boolean>(false);
  label = input<string>('');
  /** Accessible name; defaults to `label`. */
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
    linkErrorToControl({
      host: this.control,
      control: 'input',
      invalid: this.showError,
      message: this.firstErrorMessage,
    });
  }

  onChange(event: Event): void {
    // O evento nativo borbulharia até o host e chegaria a quem usa `(change)`.
    event.stopPropagation();
    const target = event.target as HTMLInputElement & { checked: boolean };
    this.checked.set(target.checked);
    this.change.emit(target.checked);
  }

  onBlur(): void {
    this.touch.emit();
  }

  /** Leva o foco ao controle — usado pelo Signal Forms (`focusBoundControl()`). */
  focus(options?: FocusOptions): void {
    this.control()?.nativeElement.focus(options);
  }
}
