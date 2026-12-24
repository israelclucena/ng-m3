import '@material/web/switch/switch.js';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  effect,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import type { ValidationError } from '@angular/forms/signals';
import { linkErrorToControl } from '../../utils/control-error';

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
  host: { '[attr.aria-disabled]': "disabled() ? 'true' : null" },
})
export class SwitchComponent {
  private readonly control =
    viewChild<ElementRef<HTMLElement & { selected?: boolean; updateComplete?: Promise<unknown> }>>('control');

  // --- Inputs ---
  /** @deprecated use [formField] or [checked] — kept for backward compat. */
  selected = input<boolean | undefined>(undefined);
  disabled = input<boolean>(false);
  icons = input<boolean>(false);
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
    effect(() => {
      const legacy = this.selected();
      if (legacy !== undefined) this.checked.set(legacy);
    });
    // Depois que a pessoa usa a chave, o `md-switch` não leva mais `selected` ao
    // `<input>` de dentro: sem isto, um reset do formulário deixa o leitor de
    // tela no valor antigo e o clique seguinte se perde.
    afterRenderEffect(() => {
      this.checked();
      const host = this.control()?.nativeElement;
      void host?.updateComplete?.then(() => {
        const input = host.shadowRoot?.querySelector('input');
        if (input) input.checked = !!host.selected;
      });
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

  /** Leva o foco ao controle — usado pelo Signal Forms (`focusBoundControl()`). */
  focus(options?: FocusOptions): void {
    this.control()?.nativeElement.focus(options);
  }
}
