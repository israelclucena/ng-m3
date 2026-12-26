import '@material/web/select/outlined-select.js';
import '@material/web/select/filled-select.js';
import '@material/web/select/select-option.js';
import { NgTemplateOutlet } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import type { ValidationError } from '@angular/forms/signals';
import { linkErrorToControl } from '../../utils/control-error';

export type SelectVariant = 'outlined' | 'filled';

/** O que se usa de `md-*-select` aqui. */
type MdSelect = HTMLElement & {
  value: string;
  readonly options?: readonly { value: string; updateComplete?: Promise<unknown> }[];
  readonly selectedOptions?: readonly { value: string; selected: boolean }[];
  select?(value: string): void;
  reset?(): void;
};

/**
 * IU Select — Angular wrapper over @material/web select.
 *
 * Usage:
 *   <iu-select variant="outlined" label="País">
 *     <md-select-option value="pt"><div slot="headline">Portugal</div></md-select-option>
 *     <md-select-option value="br"><div slot="headline">Brasil</div></md-select-option>
 *   </iu-select>
 *
 *   <iu-select [formField]="f.pais" label="País">...</iu-select>
 *
 * Implements Signal Forms' `FormValueControl<string>` contract: `value` is a
 * `model()`. `errorText` keeps working standalone; when unset and the field
 * is touched+invalid, the first bound error message is shown automatically.
 */
@Component({
  selector: 'iu-select',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './select.component.html',
  styleUrl: './select.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: { '[attr.aria-disabled]': "disabled() ? 'true' : null" },
})
export class SelectComponent {
  private readonly field = viewChild<ElementRef<HTMLElement>>('field');

  // --- Inputs ---
  /** M3 select variant */
  variant = input<SelectVariant>('outlined');

  /** Label text */
  label = input<string>('');

  /** Hard-disabled */
  disabled = input<boolean>(false);

  /** Required field */
  required = input<boolean>(false);

  /** Error text shown below the select (overrides the bound field's error) */
  errorText = input<string>('');

  /** Supporting text shown below the select */
  supportingText = input<string>('');

  /** Accessible name when there is no visible `label` */
  ariaLabel = input<string>('');

  // --- FormValueControl contract ---
  value = model<string>('');
  touched = input<boolean>(false);
  invalid = input<boolean>(false);
  errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  touch = output<void>();

  // --- Outputs ---
  // eslint-disable-next-line @angular-eslint/no-output-native -- `change` é API pública; renomear quebra quem já usa `(change)`
  change = output<Event>();
  // eslint-disable-next-line @angular-eslint/no-output-native -- `input` é API pública; renomear quebra quem já usa `(input)`
  input = output<Event>();

  // --- Derived ---
  private readonly fieldInvalid = computed(() => this.touched() && this.invalid());

  effectiveErrorText = computed(
    () => this.errorText() || (this.fieldInvalid() ? this.errors()[0]?.message ?? '' : ''),
  );

  /** Also true when the field is invalid but its error carries no message. */
  hasError = computed(() => !!this.effectiveErrorText() || this.fieldInvalid());

  hostClass = computed(() => {
    const c = ['iu-select', `iu-select--${this.variant()}`];
    if (this.disabled()) c.push('iu-select--disabled');
    if (this.hasError()) c.push('iu-select--error');
    return c.join(' ');
  });

  constructor() {
    // `md-*-select` já descreve o combobox com a mensagem, mas não o marca como inválido.
    linkErrorToControl({ host: this.field, control: '[role="combobox"]', invalid: this.hasError });

    // `md-*-select` só procura a opção no instante em que o valor muda. Depois do
    // binding de `[value]`, e a cada vez que as opções mudam, acerta a tela.
    afterRenderEffect(() => {
      this.value();
      this.syncSelection();
    });
    afterRenderEffect((onCleanup) => {
      const select = this.field()?.nativeElement;
      if (!select) return;
      const observer = new MutationObserver(() => void this.syncSelection());
      observer.observe(select, { childList: true, subtree: true });
      onCleanup(() => observer.disconnect());
    });
  }

  /** Marca a opção de `value`; sem nenhuma com esse valor, desmarca a que estiver. */
  private async syncSelection(): Promise<void> {
    const select = this.field()?.nativeElement as MdSelect | undefined;
    if (!select?.options) return;
    // O texto da opção só existe depois que ela se desenha.
    await Promise.all(select.options.map((option) => option.updateComplete));

    const value = this.value() ?? '';
    if (select.options.some((option) => option.value === value)) {
      if (!select.selectedOptions?.some((option) => option.value === value)) select.select?.(value);
    } else if (select.value !== value) {
      // A opção que está na tela pode já ter saído da lista: aí não há o que
      // desmarcar, e só o `reset` apaga o texto dela.
      select.reset?.();
      for (const option of select.selectedOptions ?? []) option.selected = false;
    }
  }

  onChange(e: Event): void {
    // Sem isto o mesmo evento chega ao host e `(change)` dispara duas vezes.
    e.stopPropagation();
    const target = e.target as (HTMLElement & { value?: string }) | null;
    if (target && typeof target.value === 'string') this.value.set(target.value);
    this.change.emit(e);
  }

  onInput(e: Event): void {
    e.stopPropagation();
    this.input.emit(e);
  }

  onBlur(): void {
    this.touch.emit();
  }

  /** Leva o foco ao controle — usado pelo Signal Forms (`focusBoundControl()`). */
  focus(options?: FocusOptions): void {
    this.field()?.nativeElement.focus(options);
  }
}
