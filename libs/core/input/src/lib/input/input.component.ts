import '@material/web/textfield/outlined-text-field.js';
import '@material/web/textfield/filled-text-field.js';
import '@material/web/icon/icon.js';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  ViewEncapsulation,
  computed,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import type { ValidationError } from '@angular/forms/signals';
import { submitFormOnEnter } from '../submit-on-enter';

export type InputVariant = 'outlined' | 'filled';
export type InputType = 'text' | 'password' | 'email' | 'number' | 'search' | 'tel';

/**
 * IU Input Component — Angular wrapper over @material/web text fields.
 *
 * Uses md-outlined-text-field (default) and md-filled-text-field.
 * Same pattern as ButtonComponent: @switch on variant.
 *
 * Usage:
 *   <iu-input label="Nome" [formField]="f.nome"></iu-input>
 *   <iu-input label="Nome" [(value)]="nome" errorText="Obrigatório"></iu-input>
 *
 * Implements Signal Forms' `FormValueControl<string>` contract: once the bound
 * field is touched+invalid, its first error message is shown automatically.
 * `errorText` keeps working standalone and wins over the field's message.
 *
 * Enter submits the surrounding form, as in a native input. To keep `(entered)`
 * from also submitting, call `preventDefault()` on its event.
 */
@Component({
  selector: 'iu-input',
  standalone: true,
  templateUrl: './input.component.html',
  styleUrl: './input.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: { '[attr.aria-disabled]': "disabled() ? 'true' : null" },
})
export class InputComponent {
  // --- Native field ref (Signal Forms `FormUiControl.focus` contract) ---
  @ViewChild('field', { read: ElementRef })
  private readonly fieldRef?: ElementRef<HTMLElement>;

  // --- Inputs ---
  variant = input<InputVariant>('outlined');
  type = input<InputType>('text');
  label = input<string>('');
  placeholder = input<string>('');
  /** Supporting text shown below the field. */
  supportingText = input<string>('');
  /** @deprecated use `supportingText`. */
  hint = input<string>('');
  /** Error text shown below the field (overrides the bound field's error). */
  errorText = input<string>('');
  /** @deprecated use `errorText`; with `[formField]` the message is automatic. */
  errorMessage = input<string>('');
  /** Accessible name when there is no visible `label`. */
  ariaLabel = input<string>('');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  fullWidth = input<boolean>(false);
  prefixIcon = input<string>('');
  suffixIcon = input<string>('');
  autocomplete = input<string>('');
  /** Accessible name of the button that reveals the password (`type="password"`). */
  showPasswordLabel = input<string>('Show password');
  /** Its name while the password is visible. */
  hidePasswordLabel = input<string>('Hide password');

  // --- FormValueControl contract ---
  value = model<string>('');
  touched = input<boolean>(false);
  invalid = input<boolean>(false);
  errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  touch = output<void>();

  // --- Outputs ---
  focused = output<FocusEvent>();
  blurred = output<FocusEvent>();
  entered = output<KeyboardEvent>();

  // --- Internal state ---
  showPassword = signal(false);

  // --- Computed ---
  private readonly fieldInvalid = computed(() => this.touched() && this.invalid());

  effectiveErrorText = computed(
    () =>
      this.errorText() ||
      this.errorMessage() ||
      (this.fieldInvalid() ? this.errors()[0]?.message ?? '' : ''),
  );
  effectiveSupportingText = computed(() => this.supportingText() || this.hint());
  /** Also true when the field is invalid but its error carries no message. */
  hasError = computed(() => !!this.effectiveErrorText() || this.fieldInvalid());
  hasPrefix = computed(() => !!this.prefixIcon());
  hasSuffix = computed(() => !!this.suffixIcon() || this.type() === 'password');

  effectiveType = computed(() =>
    this.type() === 'password' && this.showPassword() ? 'text' : this.type()
  );

  passwordIcon = computed(() =>
    this.showPassword() ? 'visibility_off' : 'visibility'
  );

  hostClass = computed(() => {
    const c = ['iu-input'];
    if (this.fullWidth()) c.push('iu-input--full-width');
    return c.join(' ');
  });

  // --- Handlers ---
  onFocus(e: FocusEvent): void {
    this.focused.emit(e);
  }

  onBlur(e: FocusEvent): void {
    this.blurred.emit(e);
    this.touch.emit();
  }

  onInput(e: Event): void {
    const target = e.target as HTMLInputElement;
    this.value.set(target.value);
  }

  onKeydown(e: KeyboardEvent): void {
    if (e.key === 'Enter') this.entered.emit(e);
    submitFormOnEnter(e);
  }

  togglePassword(): void {
    this.showPassword.update(v => !v);
  }

  /**
   * Focuses the underlying md-*-text-field (which delegates to its native
   * input). Implements the optional `focus()` member of Signal Forms'
   * `FormUiControl` contract so a field bound via `[formField]` can be
   * focused programmatically (e.g. move focus to the first invalid field).
   */
  focus(options?: FocusOptions): void {
    this.fieldRef?.nativeElement.focus(options);
  }
}
