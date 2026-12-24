import '@material/web/radio/radio.js';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { ɵsubmitFormOnEnter } from 'ng-m3/input';
import { RadioGroupComponent } from '../radio-group/radio-group.component';

/**
 * IU Radio — Angular wrapper over @material/web md-radio.
 *
 * M3 spec: 20×20px icon, 48×48px touch target.
 *
 * Usage:
 *   <iu-radio name="color" value="red" label="Red"></iu-radio>
 *   <iu-radio name="color" value="blue" label="Blue" [checked]="true"></iu-radio>
 *
 * When nested inside an `iu-radio-group` (which implements Signal Forms'
 * `FormValueControl<string>` contract), `checked`/`disabled`/`name` are
 * instead derived from the group (its own generated `name`, shared by every
 * option so Tab/arrow-key navigation groups them) and clicking calls back
 * into the group — see `iu-radio-group` for `[formField]` usage.
 */
@Component({
  selector: 'iu-radio',
  standalone: true,
  templateUrl: './radio.component.html',
  styleUrl: './radio.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: { '[attr.aria-disabled]': "effectiveDisabled() ? 'true' : null" },
})
export class RadioComponent {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly group = inject(RadioGroupComponent, { optional: true });

  /** Enter submits the surrounding form, as in the native control. */
  protected readonly submitOnEnter = ɵsubmitFormOnEnter;

  // --- Inputs ---
  checked = input<boolean>(false);
  disabled = input<boolean>(false);
  name = input<string>('');
  value = input<string>('');
  label = input<string>('');
  ariaLabel = input<string>('');

  // --- Outputs ---
  // eslint-disable-next-line @angular-eslint/no-output-native -- `change` é API pública; renomear quebra quem já usa `(change)`
  change = output<string>();

  // --- Derived (group-aware) ---
  effectiveChecked = computed(() =>
    this.group ? this.group.value() === this.value() : this.checked(),
  );
  effectiveDisabled = computed(() => !!this.group?.disabled() || this.disabled());
  effectiveName = computed(() => this.group?.name ?? this.name());

  onChange(event: Event): void {
    // O evento nativo borbulharia até o host e chegaria a quem usa `(change)`.
    event.stopPropagation();
    if (this.group) {
      this.group.select(this.value());
    }
    this.change.emit(this.value());
  }

  onBlur(): void {
    this.group?.markTouched();
  }
}
