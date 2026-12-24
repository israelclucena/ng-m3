import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  ViewEncapsulation,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import { ButtonComponent } from 'ng-m3/button';

export interface StepperStep {
  /** Step label */
  label: string;
  /** Optional description below the label */
  description?: string;
  /** Material Symbols icon (overrides step number) */
  icon?: string;
  /** Shows the "optional" text; whether it can be left empty is up to its validation */
  optional?: boolean;
  /** Shows the error state. Only visual: use `invalid` or `fields` to hold the user back */
  hasError?: boolean;
  /**
   * Signal Forms fields of this step, in screen order. The step is valid when
   * all of them are; when it refuses to advance they are marked as touched and
   * the first invalid one gets focus.
   */
  fields?: readonly FieldTree<unknown>[];
  /** Same as `fields`, for a step without a form (e.g. nothing picked yet) */
  invalid?: boolean;
}

export type StepperOrientation = 'horizontal' | 'vertical';
export type StepperMode = 'linear' | 'free';

export interface StepChangeEvent {
  previousIndex: number;
  currentIndex: number;
}

export interface StepRefusedEvent {
  /** The step that is not valid yet; it is the one on screen */
  index: number;
}

/** Every text the stepper writes on its own. */
export interface StepperLabels {
  /** Accessible name of the list of steps */
  steps: string;
  optional: string;
  /** Read by screen readers after the step label */
  completed: string;
  /** Read by screen readers after the step label */
  error: string;
  back: string;
  next: string;
  finish: string;
  /** Announced when the step changes; `position` is 1-based */
  stepChanged: (label: string, position: number, total: number) => string;
  /** Announced when an invalid step refuses to advance */
  refused: (label: string) => string;
  /** Announced when async validation of the step is still running */
  pending: (label: string) => string;
}

const DEFAULT_LABELS: StepperLabels = {
  steps: 'Steps',
  optional: 'Optional',
  completed: 'Completed',
  error: 'Has errors',
  back: 'Back',
  next: 'Next',
  finish: 'Finish',
  stepChanged: (label, position, total) => `Step ${position} of ${total}: ${label}`,
  refused: (label) => `${label} has errors`,
  pending: (label) => `${label} is still being checked`,
};

let nextId = 0;

/**
 * Stepper — a task split into steps, linear or free. Below 600px the steps
 * stack vertically.
 *
 * The content is yours: project the current step, switching on `activeStep`.
 * A linear stepper doesn't leave an invalid step going forward; going back is
 * always allowed. A free one goes anywhere, and only `finish()` requires every
 * step to be valid.
 *
 * @example
 * ```html
 * <iu-stepper [steps]="steps()" [(activeStep)]="step" (finished)="send()">
 *   @switch (step()) {
 *     @case (0) { <iu-input label="Name" [formField]="f.name" /> }
 *     @case (1) { <iu-input label="City" [formField]="f.city" /> }
 *   }
 * </iu-stepper>
 * ```
 */
@Component({
  selector: 'iu-stepper',
  standalone: true,
  imports: [ButtonComponent],
  templateUrl: './stepper.component.html',
  styleUrl: './stepper.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperComponent {
  private readonly injector = inject(Injector);
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  /** Step definitions */
  steps = input<StepperStep[]>([]);
  /** Current step (0-based). Setting it from outside skips validation and doesn't move focus */
  activeStep = model(0);
  /** Orientation from 600px up; below that it is always vertical */
  orientation = input<StepperOrientation>('horizontal');
  /** Navigation mode */
  mode = input<StepperMode>('linear');
  /** Shows the Back / Next / Finish buttons */
  showControls = input(true);
  /** Disables the steps and the built-in buttons, e.g. while sending */
  disabled = input(false);
  /** Texts to translate; the ones left out keep the English default */
  labels = input<Partial<StepperLabels>>({});

  /** Emits when the user or a method of the stepper changes the step */
  stepChange = output<StepChangeEvent>();
  /** Emits when an invalid step refuses to advance or finish */
  refused = output<StepRefusedEvent>();
  /** Emits on finish, once every step is valid */
  finished = output<void>();

  protected readonly id = `iu-stepper-${nextId++}`;
  protected readonly text = computed<StepperLabels>(() => ({ ...DEFAULT_LABELS, ...this.labels() }));
  protected readonly announcement = signal('');

  /** Step on screen: `activeStep` kept inside the range when `steps` shrinks. */
  protected readonly current = computed(() =>
    Math.max(0, Math.min(this.activeStep(), this.steps().length - 1)),
  );

  /** -1 until there are steps, so that starting on a later step is not a change. */
  private readonly position = computed(() => (this.steps().length ? this.current() : -1));

  /** Furthest step seen; a linear stepper lets the user go back up to it. */
  private readonly furthest = linkedSignal<number, number>({
    source: this.position,
    computation: (position, previous) => Math.max(position, previous?.value ?? 0),
  });

  /** Steps left behind going forward. Starting on a later step counts the ones before it. */
  private readonly passed = linkedSignal<number, ReadonlySet<number>>({
    source: this.position,
    computation: (position, previous) => {
      const passed = new Set(previous?.value);
      const from = previous?.source ?? -1;
      if (this.mode() === 'free' && from >= 0) {
        if (position > from) passed.add(from);
      } else {
        for (let i = 0; i < position; i++) passed.add(i);
      }
      return passed;
    },
  });

  constructor() {
    let announced = -1;
    effect(() => {
      const position = this.position();
      untracked(() => {
        if (announced >= 0 && position >= 0 && position !== announced) {
          const total = this.steps().length;
          this.announce(this.text().stepChanged(this.steps()[position].label, position + 1, total));
        }
        announced = position;
      });
    });
  }

  /** Whether the step was left behind and is still valid */
  isCompleted(index: number): boolean {
    return (
      index !== this.current() && this.passed().has(index) && !this.hasError(index) && this.isValid(this.steps()[index])
    );
  }

  /** Whether the step shows the error state */
  hasError(index: number): boolean {
    const step = this.steps()[index];
    if (!step) return false;
    return (
      !!step.hasError ||
      (!!step.invalid && this.passed().has(index)) ||
      !!step.fields?.some((field) => field().touched() && field().invalid())
    );
  }

  /** Whether the user can go to the step by clicking on it */
  isClickable(index: number): boolean {
    return this.mode() === 'free' || index <= this.furthest();
  }

  /** @internal */
  onStepClick(index: number): void {
    if (this.isClickable(index)) this.goTo(index);
  }

  /** Go to the next step; in a linear stepper, only if this one is valid */
  next(): void {
    this.goTo(this.current() + 1);
  }

  /** Go to the previous step */
  back(): void {
    this.goTo(this.current() - 1);
  }

  /**
   * Go to a step. Going forward, a linear stepper stops at the first invalid
   * step in between.
   */
  goTo(index: number): void {
    const from = this.current();
    if (index === from || !this.steps()[index]) return;
    if (this.mode() === 'linear') {
      for (let i = from; i < index; i++) {
        if (!this.check(i)) return this.refuse(i);
      }
    } else if (index > from) {
      this.check(from);
    }
    this.move(index);
    this.afterRender(() => this.focusPanel());
  }

  /** Emits `finished` if every step is valid; otherwise stops at the first that isn't */
  finish(): void {
    const invalid = this.steps().findIndex((_, i) => !this.check(i));
    if (invalid >= 0) this.refuse(invalid);
    else this.finished.emit();
  }

  /** Back to the first step, forgetting which ones were completed. Resetting the form is up to you */
  reset(): void {
    this.activeStep.set(0);
    this.furthest.set(0);
    this.passed.set(new Set());
  }

  private isValid(step: StepperStep | undefined): boolean {
    // Not `!invalid()`: a field with async validation running is neither.
    return !!step && !step.invalid && !step.fields?.some((field) => !field().valid());
  }

  /** Whether the step is valid, showing its errors if it isn't. */
  private check(index: number): boolean {
    const step = this.steps()[index];
    if (this.isValid(step)) return true;
    step.fields?.forEach((field) => field().markAsTouched());
    this.passed.update((passed) => new Set(passed).add(index));
    return false;
  }

  private move(index: number): void {
    const previousIndex = this.current();
    this.activeStep.set(index);
    this.stepChange.emit({ previousIndex, currentIndex: index });
  }

  private refuse(index: number): void {
    if (index !== this.current()) this.move(index);
    this.refused.emit({ index });
    // After rendering: the step may have just changed, and the page may only
    // show its errors now.
    this.afterRender(() => {
      const step = this.steps()[index];
      if (!step) return;
      const { refused, pending } = this.text();
      const hasErrors = step.invalid || step.fields?.some((field) => field().invalid());
      this.announce((hasErrors ? refused : pending)(step.label));
      this.focusFirstInvalid(step);
    });
  }

  private announce(message: string): void {
    // The same text twice wouldn't be read again.
    this.announcement.update((last) => (last === message ? `${message}\u00a0` : message));
  }

  private afterRender(callback: () => void): void {
    afterNextRender(callback, { injector: this.injector });
  }

  private focusPanel(): void {
    // Without projected content the panel is hidden and focus stays where it is.
    this.panel().nativeElement.focus();
  }

  private focusFirstInvalid(step: StepperStep): void {
    const panel = this.panel().nativeElement;
    const root = panel.getRootNode() as Document | ShadowRoot;

    for (const field of step.fields ?? []) {
      const [error] = field().errorSummary();
      if (!error) continue;
      error.fieldTree().focusBoundControl();
      if (panel.contains(root.activeElement)) return;
    }

    for (const element of panel.querySelectorAll<HTMLElement>('*')) {
      if (!isInvalidControl(element)) continue;
      // An invalid group (e.g. of radios) can't take focus, but what is inside can.
      for (const target of [element, ...element.querySelectorAll<HTMLElement>('*')]) {
        target.focus();
        if (root.activeElement === target) return;
      }
    }
  }
}

function isInvalidControl(element: HTMLElement): boolean {
  const { error, validity, willValidate } = element as HTMLElement & {
    error?: unknown;
    validity?: ValidityState;
    willValidate?: boolean;
  };
  return (
    element.getAttribute('aria-invalid') === 'true' ||
    // @material/web moves aria-* from the host to data-aria-*.
    element.getAttribute('data-aria-invalid') === 'true' ||
    error === true ||
    (validity?.valid === false && willValidate !== false)
  );
}
