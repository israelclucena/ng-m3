import '@material/web/slider/slider.js';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  AfterViewInit,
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

/**
 * IU Slider — Angular wrapper over @material/web md-slider.
 *
 * Usage:
 *   <iu-slider [value]="50" [min]="0" [max]="100" (change)="onValue($event)"></iu-slider>
 *   <iu-slider [range]="true" [valueStart]="20" [valueEnd]="80"></iu-slider>
 *   <iu-slider [formField]="f.volume" [min]="0" [max]="100"></iu-slider>
 *
 * Implements Signal Forms' `FormValueControl<number>` contract (single-thumb
 * mode only — `value` is a `model()`). Range mode keeps using
 * `valueStart`/`valueEnd` and is not form-bindable.
 */
@Component({
  selector: 'iu-slider',
  standalone: true,
  templateUrl: './slider.component.html',
  styleUrl: './slider.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: { '[attr.aria-disabled]': "disabled() ? 'true' : null" },
})
export class SliderComponent implements AfterViewInit {
  /** Current value (single slider) — FormValueControl contract */
  value = model<number>(50);
  touched = input<boolean>(false);
  invalid = input<boolean>(false);
  errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  touch = output<void>();

  /**
   * Minimum value — accepts `undefined` because Signal Forms' `FormField`
   * reads the schema's `min()` constraint as `Signal<number | undefined>`
   * and writes it straight into this input when `[formField]` is bound.
   */
  min = input<number | undefined>(0);

  /** Maximum value — same `undefined` note as {@link min}. */
  max = input<number | undefined>(100);

  /** Step increment (0 = continuous) */
  step = input<number>(0);

  /** Show value label on thumb */
  labeled = input<boolean>(false);

  /** Disabled state */
  disabled = input<boolean>(false);

  /**
   * Accessible name. md-slider has no visible text label, so without this
   * the accessible name falls back to the raw numeric value (e.g. "50"),
   * which doesn't say what the slider controls (WCAG 4.1.2).
   */
  ariaLabel = input<string>('');

  /** Range mode: two thumbs */
  range = input<boolean>(false);

  /** Start value for range slider */
  valueStart = input<number>(0);

  /** End value for range slider */
  valueEnd = input<number>(100);

  /** Emits on committed value change */
  // eslint-disable-next-line @angular-eslint/no-output-native -- `change` é API pública; renomear quebra quem já usa `(change)`
  change = output<number | { start: number; end: number }>();

  /** Emits on every input movement */
  // eslint-disable-next-line @angular-eslint/no-output-native -- `input` é API pública; renomear quebra quem já usa `(input)`
  input = output<number | { start: number; end: number }>();

  sliderRef = viewChild<ElementRef>('sliderEl');

  effectiveMin = computed(() => this.min() ?? 0);
  effectiveMax = computed(() => this.max() ?? 100);

  hostClass = computed(() => {
    const c = ['iu-slider'];
    if (this.disabled()) c.push('iu-slider--disabled');
    if (this.range()) c.push('iu-slider--range');
    return c.join(' ');
  });

  showError = computed(() => this.touched() && this.invalid());
  firstErrorMessage = computed(() => this.errors()[0]?.message ?? '');

  constructor() {
    linkErrorToControl({
      host: this.sliderRef,
      control: 'input',
      invalid: this.showError,
      message: this.firstErrorMessage,
    });

    // Um valor fora dos limites é cortado na tela. Quando os limites mudam, o
    // `md-slider` parte do valor cortado: pede que ele releia o de verdade.
    afterRenderEffect(() => {
      this.effectiveMin();
      this.effectiveMax();
      const el = this.sliderRef()?.nativeElement;
      for (const name of this.range() ? ['valueStart', 'valueEnd'] : ['value']) el?.requestUpdate?.(name, null);
    });
  }

  ngAfterViewInit(): void {
    const el = this.sliderRef()?.nativeElement;
    if (!el) return;

    // Os eventos nativos borbulhariam até o host e chegariam a quem usa
    // `(change)`/`(input)`.
    el.addEventListener('change', (event: Event) => {
      event.stopPropagation();
      if (this.range()) {
        this.change.emit({ start: el.valueStart, end: el.valueEnd });
      } else {
        this.value.set(el.value);
        this.change.emit(el.value);
      }
      this.touch.emit();
    });

    el.addEventListener('input', (event: Event) => {
      event.stopPropagation();
      if (this.range()) {
        this.input.emit({ start: el.valueStart, end: el.valueEnd });
      } else {
        this.value.set(el.value);
        this.input.emit(el.value);
      }
    });
  }

  onBlur(): void {
    this.touch.emit();
  }

  /** Leva o foco ao controle — usado pelo Signal Forms (`focusBoundControl()`). */
  focus(options?: FocusOptions): void {
    this.sliderRef()?.nativeElement.focus(options);
  }
}
