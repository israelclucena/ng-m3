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
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export type DatePickerMode = 'single' | 'range';

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** Same day `months` ahead, or the last day of that month when it is shorter. */
function addMonths(date: Date, months: number): Date {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + months + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + months, Math.min(date.getDate(), lastDay));
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * DatePicker — M3-spec date picker with calendar overlay and optional range selection.
 *
 * Supports single date and date range modes.
 *
 * Keyboard, as in the ARIA date picker dialog: Enter or Space opens the calendar with the focus on
 * the chosen day (or today). In the grid, arrows move by day and week, Home/End go to the ends of
 * the week, PageUp/PageDown change the month and, with Shift, the year. Enter or Space chooses;
 * Esc closes and gives the focus back to the field.
 *
 * Pure Angular Signals; no external date library required.
 *
 * @example
 * ```html
 * <!-- Single date -->
 * <iu-date-picker
 *   label="Check-in date"
 *   (dateChange)="onDate($event)"
 * />
 *
 * <!-- Date range -->
 * <iu-date-picker
 *   mode="range"
 *   label="Travel dates"
 *   (rangeChange)="onRange($event)"
 * />
 * ```
 */
@Component({
  selector: 'iu-date-picker',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="iu-date-picker" [class.iu-date-picker--open]="open()">
      <!-- Trigger input -->
      <div
        class="iu-date-picker__field"
        [class.iu-date-picker__field--focused]="open()"
        [class.iu-date-picker__field--error]="!!errorMessage()"
        [class.iu-date-picker__field--disabled]="disabled()"
        role="button"
        [attr.tabindex]="disabled() ? -1 : 0"
        [attr.aria-haspopup]="'dialog'"
        [attr.aria-expanded]="open()"
        [attr.aria-disabled]="disabled() || null"
        (click)="toggle()"
        (keydown.enter)="toggle(); $event.preventDefault()"
        (keydown.space)="toggle(); $event.preventDefault()"
      >
        <span class="material-symbols-outlined iu-date-picker__calendar-icon" aria-hidden="true">calendar_month</span>
        <div class="iu-date-picker__text">
          <span class="iu-date-picker__label">{{ label() }}</span>
          <span class="iu-date-picker__value">{{ displayValue() }}</span>
        </div>
      </div>
      <!-- Fora do campo: um botão dentro de outro some para o leitor de tela -->
      @if (hasValue()) {
        <button type="button" class="iu-date-picker__clear" [disabled]="disabled()" (click)="clear($event)" aria-label="Clear date">
          <span class="material-symbols-outlined" aria-hidden="true">close</span>
        </button>
      }

      <!-- Calendar overlay -->
      @if (open()) {
        <div
          class="iu-date-picker__overlay"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="label()"
          (keydown.escape)="onEscape($event)"
          (keydown)="onOverlayTab($event)"
        >
          <!-- Header: month/year nav -->
          <div class="iu-date-picker__header">
            <button type="button" class="iu-date-picker__nav" (click)="prevMonth()" aria-label="Previous month">
              <span class="material-symbols-outlined" aria-hidden="true">chevron_left</span>
            </button>
            <button type="button" class="iu-date-picker__month-btn" [attr.aria-expanded]="yearView()" (click)="toggleYearView()">
              <span aria-live="polite">{{ MONTHS[viewMonth()] }} {{ viewYear() }}</span>
              <span class="material-symbols-outlined" aria-hidden="true">arrow_drop_down</span>
            </button>
            <button type="button" class="iu-date-picker__nav" (click)="nextMonth()" aria-label="Next month">
              <span class="material-symbols-outlined" aria-hidden="true">chevron_right</span>
            </button>
          </div>

          @if (!yearView()) {
            <div role="grid" tabindex="-1" [attr.aria-label]="MONTHS[viewMonth()] + ' ' + viewYear()" (keydown)="onGridKeydown($event)">
              <!-- Day headers -->
              <div class="iu-date-picker__days-header" role="row">
                @for (day of DAYS; track day; let i = $index) {
                  <span role="columnheader" [attr.aria-label]="DAY_NAMES[i]">{{ day }}</span>
                }
              </div>

              <!-- Calendar grid -->
              <div class="iu-date-picker__grid" role="rowgroup">
                @for (week of calendarWeeks(); track $index) {
                  <div class="iu-date-picker__week" role="row">
                    @for (cell of week; track $index) {
                      @if (cell) {
                        <button
                          type="button"
                          role="gridcell"
                          class="iu-date-picker__cell"
                          [class.iu-date-picker__cell--today]="isToday(cell)"
                          [class.iu-date-picker__cell--selected]="isSelected(cell)"
                          [class.iu-date-picker__cell--range-start]="isRangeStart(cell)"
                          [class.iu-date-picker__cell--range-end]="isRangeEnd(cell)"
                          [class.iu-date-picker__cell--in-range]="isInRange(cell)"
                          [class.iu-date-picker__cell--disabled]="isDisabled(cell)"
                          [tabindex]="sameDay(cell, tabbableDate()) ? 0 : -1"
                          (click)="onDayClick(cell)"
                          (focus)="onDayFocus(cell)"
                          (mouseenter)="onDayHover(cell)"
                          [attr.aria-label]="formatAriaDate(cell)"
                          [attr.aria-current]="isToday(cell) ? 'date' : null"
                          [attr.aria-disabled]="isDisabled(cell) || null"
                          [attr.aria-selected]="isSelected(cell)"
                        >{{ cell.getDate() }}</button>
                      } @else {
                        <span class="iu-date-picker__cell iu-date-picker__cell--empty" role="gridcell"></span>
                      }
                    }
                  </div>
                }
              </div>
            </div>

            <!-- Range mode footer -->
            @if (mode() === 'range') {
              <div class="iu-date-picker__range-footer">
                <span>{{ rangeFooterText() }}</span>
              </div>
            }
          } @else {
            <!-- Year/month selector -->
            <div class="iu-date-picker__year-grid">
              @for (month of MONTHS; track month; let i = $index) {
                <button
                  type="button"
                  class="iu-date-picker__month-cell"
                  [class.iu-date-picker__month-cell--active]="i === viewMonth()"
                  [attr.aria-label]="month"
                  [attr.aria-pressed]="i === viewMonth()"
                  (click)="selectMonth(i)"
                >{{ month.slice(0, 3) }}</button>
              }
            </div>
            <div class="iu-date-picker__year-nav">
              <button type="button" class="iu-date-picker__nav" (click)="prevYear()" aria-label="Previous year">
                <span class="material-symbols-outlined" aria-hidden="true">chevron_left</span>
              </button>
              <span>{{ viewYear() }}</span>
              <button type="button" class="iu-date-picker__nav" (click)="nextYear()" aria-label="Next year">
                <span class="material-symbols-outlined" aria-hidden="true">chevron_right</span>
              </button>
            </div>
          }
        </div>
      }
    </div>

    <!-- Helper / Error -->
    @if (errorMessage()) {
      <p class="iu-date-picker__error">
        <span class="material-symbols-outlined" aria-hidden="true">error</span>
        {{ errorMessage() }}
      </p>
    } @else if (helperText()) {
      <p class="iu-date-picker__helper">{{ helperText() }}</p>
    }
  `,
  styles: [`
    :host { display: block; position: relative; }

    .iu-date-picker {
      position: relative;
      display: inline-block;
      width: 100%;
    }

    /* ── Field ── */
    .iu-date-picker__field {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 48px 12px 16px; /* 48px: lugar do botão de limpar */
      border-radius: 4px 4px 0 0;
      background: var(--md-sys-color-surface-container-highest, #e6e0e9);
      border-bottom: 1px solid var(--md-sys-color-on-surface-variant, #49454f);
      cursor: pointer;
      min-height: 56px;
      transition: border-color 0.2s;

      &.iu-date-picker__field--focused {
        border-bottom: 2px solid var(--md-sys-color-primary, #6750a4);
      }

      &.iu-date-picker__field--error {
        border-bottom: 2px solid var(--md-sys-color-error, #b3261e);
      }

      &.iu-date-picker__field--disabled {
        opacity: 0.38;
        cursor: not-allowed;
      }
    }

    .iu-date-picker__calendar-icon {
      color: var(--md-sys-color-on-surface-variant, #49454f);
      font-size: 20px;
      flex-shrink: 0;
    }

    .iu-date-picker__text {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .iu-date-picker__label {
      font-size: 12px;
      color: var(--md-sys-color-primary, #6750a4);
      font-weight: 500;
    }

    .iu-date-picker__value {
      font-size: 16px;
      color: var(--md-sys-color-on-surface, #1c1b1f);
    }

    .iu-date-picker__clear {
      position: absolute;
      top: 16px;
      right: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border: none;
      background: transparent;
      cursor: pointer;
      border-radius: 50%;
      color: var(--md-sys-color-on-surface-variant, #49454f);
      padding: 0;

      &:hover:not(:disabled) { background: rgba(0,0,0,0.08); }
      &:disabled { opacity: 0.38; cursor: not-allowed; }
      .material-symbols-outlined { font-size: 18px; }
    }

    /* ── Overlay ── */
    .iu-date-picker__overlay {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      z-index: 200;
      background: var(--md-sys-color-surface-container, #f3edf7);
      border-radius: 16px;
      box-shadow: var(--md-sys-elevation-3, 0 4px 12px rgba(0,0,0,.2));
      padding: 16px;
      min-width: 320px;
      animation: iu-dp-in 0.15s ease-out;
    }

    @keyframes iu-dp-in {
      from { opacity: 0; transform: translateY(-8px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    /* ── Header ── */
    .iu-date-picker__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }

    .iu-date-picker__month-btn {
      display: flex;
      align-items: center;
      gap: 4px;
      border: none;
      background: transparent;
      font-size: 14px;
      font-weight: 600;
      color: var(--md-sys-color-on-surface, #1c1b1f);
      cursor: pointer;
      border-radius: 8px;
      padding: 6px 8px;

      &:hover { background: var(--md-sys-color-surface-container-high, #ece6f0); }
      .material-symbols-outlined { font-size: 18px; }
    }

    .iu-date-picker__nav {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border: none;
      background: transparent;
      cursor: pointer;
      border-radius: 50%;
      color: var(--md-sys-color-on-surface-variant, #49454f);

      &:hover { background: var(--md-sys-color-surface-container-high, #ece6f0); }
      .material-symbols-outlined { font-size: 20px; }
    }

    /* ── Day headers ── */
    .iu-date-picker__days-header {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      margin-bottom: 4px;

      span {
        text-align: center;
        font-size: 11px;
        font-weight: 600;
        color: var(--md-sys-color-on-surface-variant, #49454f);
        padding: 4px 0;
      }
    }

    /* ── Grid ── */
    .iu-date-picker__grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 2px;
    }

    .iu-date-picker__week { display: contents; }

    .iu-date-picker__field:focus-visible,
    .iu-date-picker__overlay button:focus-visible {
      outline: 2px solid var(--md-sys-color-primary, #6750a4);
      outline-offset: 2px;
    }

    .iu-date-picker__cell {
      width: 40px;
      height: 40px;
      border: none;
      background: transparent;
      border-radius: 50%;
      font-size: 14px;
      cursor: pointer;
      color: var(--md-sys-color-on-surface, #1c1b1f);
      transition: background 0.15s, color 0.15s;

      &:hover:not(.iu-date-picker__cell--disabled) {
        background: var(--md-sys-color-surface-container-high, #ece6f0);
      }

      &.iu-date-picker__cell--empty { visibility: hidden; cursor: default; }

      &.iu-date-picker__cell--today {
        border: 1px solid var(--md-sys-color-primary, #6750a4);
        color: var(--md-sys-color-primary, #6750a4);
        font-weight: 600;
      }

      &.iu-date-picker__cell--selected {
        background: var(--md-sys-color-primary, #6750a4) !important;
        color: var(--md-sys-color-on-primary, #fff) !important;
        font-weight: 600;
        border-radius: 50%;
      }

      &.iu-date-picker__cell--range-start {
        background: var(--md-sys-color-primary, #6750a4) !important;
        color: var(--md-sys-color-on-primary, #fff) !important;
        border-radius: 50% 0 0 50%;
      }

      &.iu-date-picker__cell--range-end {
        background: var(--md-sys-color-primary, #6750a4) !important;
        color: var(--md-sys-color-on-primary, #fff) !important;
        border-radius: 0 50% 50% 0;
      }

      &.iu-date-picker__cell--in-range {
        background: var(--md-sys-color-primary-container, #eaddff);
        color: var(--md-sys-color-on-primary-container, #21005d);
        border-radius: 0;
      }

      &.iu-date-picker__cell--disabled {
        opacity: 0.38;
        cursor: not-allowed;
      }
    }

    /* ── Range footer ── */
    .iu-date-picker__range-footer {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--md-sys-color-outline-variant, #cac4d0);
      font-size: 12px;
      color: var(--md-sys-color-on-surface-variant, #49454f);
      text-align: center;
    }

    /* ── Year/Month grid ── */
    .iu-date-picker__year-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-bottom: 12px;
    }

    .iu-date-picker__month-cell {
      padding: 10px;
      border: none;
      border-radius: 8px;
      background: transparent;
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      color: var(--md-sys-color-on-surface, #1c1b1f);

      &:hover { background: var(--md-sys-color-surface-container-high, #ece6f0); }

      &.iu-date-picker__month-cell--active {
        background: var(--md-sys-color-primary, #6750a4);
        color: var(--md-sys-color-on-primary, #fff);
      }
    }

    .iu-date-picker__year-nav {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      font-size: 14px;
      font-weight: 600;
      color: var(--md-sys-color-on-surface, #1c1b1f);
    }

    /* ── Helper/Error ── */
    .iu-date-picker__error,
    .iu-date-picker__helper {
      font-size: 12px;
      margin: 4px 16px 0;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .iu-date-picker__error {
      color: var(--md-sys-color-error, #b3261e);
      .material-symbols-outlined { font-size: 14px; }
    }

    .iu-date-picker__helper {
      color: var(--md-sys-color-on-surface-variant, #49454f);
    }
  `],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatePickerComponent {
  // expose constants to template
  readonly MONTHS = MONTHS;
  readonly DAYS = DAYS;
  readonly DAY_NAMES = DAY_NAMES;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  // ── Inputs ──
  /** Field label */
  label = input<string>('Date');
  /** Single or range mode */
  mode = input<DatePickerMode>('single');
  /** Date chosen at first (single mode). Changing it to another day later replaces the current choice. */
  initialDate = input<Date | null>(null);
  /** Min selectable date */
  minDate = input<Date | null>(null);
  /** Max selectable date */
  maxDate = input<Date | null>(null);
  /** Whether picker is disabled */
  disabled = input<boolean>(false);
  /** Helper text */
  helperText = input<string>('');
  /** Override error message */
  errorMessage = input<string>('');

  // ── Outputs ──
  /** Emitted when a single date is selected */
  dateChange = output<Date | null>();
  /** Emitted when a range is selected (range mode) */
  rangeChange = output<DateRange>();

  // ── State ──
  readonly open = signal(false);
  readonly yearView = signal(false);

  // View state
  private readonly _now = new Date();
  readonly viewMonth = signal(this._now.getMonth());
  readonly viewYear = signal(this._now.getFullYear());

  // Selected values
  // Compara o dia, não o objeto: quem recria a mesma data a cada atualização
  // (um getter, por exemplo) desfaria a escolha da pessoa.
  private readonly initialDay = computed(() => this.initialDate(), {
    equal: (a, b) => a?.toDateString() === b?.toDateString(),
  });
  readonly selectedDate = linkedSignal<Date | null>(() => this.initialDay());
  readonly rangeStart = signal<Date | null>(null);
  readonly rangeEnd = signal<Date | null>(null);
  readonly hoverDate = signal<Date | null>(null);

  /** Day the keyboard is on */
  private readonly focusedDate = signal(startOfDay(this._now));

  /** The one day Tab reaches: the keyboard's, or the same day in the month on screen. */
  readonly tabbableDate = computed(() => {
    const date = this.focusedDate();
    const months = (this.viewYear() - date.getFullYear()) * 12 + this.viewMonth() - date.getMonth();
    return months === 0 ? date : addMonths(date, months);
  });

  // Computed display
  readonly hasValue = computed(() =>
    this.mode() === 'single' ? !!this.selectedDate() : !!this.rangeStart()
  );

  readonly displayValue = computed(() => {
    if (this.mode() === 'range') {
      const start = this.rangeStart();
      const end = this.rangeEnd();
      if (!start) return 'Select dates';
      if (!end) return `${this.fmt(start)} → ...`;
      return `${this.fmt(start)} → ${this.fmt(end)}`;
    }
    return this.selectedDate() ? this.fmt(this.selectedDate()!) : 'Select date';
  });

  readonly rangeFooterText = computed(() => {
    const start = this.rangeStart();
    const end = this.rangeEnd();
    if (!start) return 'Click to set start date';
    if (!end) return 'Click to set end date';
    const days = Math.round((end.getTime() - start.getTime()) / 86400000);
    return `${days} night${days !== 1 ? 's' : ''}`;
  });

  /** Flat array of Date | null for the calendar grid */
  readonly calendarCells = computed(() => {
    const year = this.viewYear();
    const month = this.viewMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (Date | null)[] = Array(firstDay).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(year, month, d));
    }
    // Pad to complete last row
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  });

  /** The same cells, one row per week */
  readonly calendarWeeks = computed(() => {
    const cells = this.calendarCells();
    return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  });

  constructor() {
    // Clique ou toque fora fecha, sem tirar o foco de onde a pessoa foi.
    effect((onCleanup) => {
      if (!this.open()) return;
      const doc = this.host.nativeElement.ownerDocument;
      const onPointerDown = (e: Event) => {
        if (!e.composedPath().includes(this.host.nativeElement)) this.open.set(false);
      };
      doc.addEventListener('pointerdown', onPointerDown, true);
      onCleanup(() => doc.removeEventListener('pointerdown', onPointerDown, true));
    });
  }

  // ── Handlers ──

  toggle(): void {
    if (this.disabled()) return;
    if (this.open()) {
      this.close();
      return;
    }
    this.yearView.set(false);
    this.open.set(true);
    this.focusDay(this.selectedDate() ?? this.rangeStart() ?? this.closestAllowed(this._now));
  }

  private close(): void {
    this.open.set(false);
    this.host.nativeElement.querySelector<HTMLElement>('.iu-date-picker__field')?.focus();
  }

  /** Shows the month of `date` and moves the focus to it. */
  private focusDay(date: Date): void {
    this.focusedDate.set(startOfDay(date));
    this.viewMonth.set(date.getMonth());
    this.viewYear.set(date.getFullYear());
    afterNextRender(
      () => this.host.nativeElement.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]')?.focus(),
      { injector: this.injector },
    );
  }

  private closestAllowed(date: Date): Date {
    const min = this.minDate();
    const max = this.maxDate();
    if (min && date < min) return min;
    if (max && date > max) return max;
    return date;
  }

  onGridKeydown(e: KeyboardEvent): void {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const from = this.tabbableDate();
    const days = (n: number) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + n);
    let to: Date;
    switch (e.key) {
      case 'ArrowLeft': to = days(-1); break;
      case 'ArrowRight': to = days(1); break;
      case 'ArrowUp': to = days(-7); break;
      case 'ArrowDown': to = days(7); break;
      case 'Home': to = days(-from.getDay()); break;
      case 'End': to = days(6 - from.getDay()); break;
      case 'PageUp': to = addMonths(from, e.shiftKey ? -12 : -1); break;
      case 'PageDown': to = addMonths(from, e.shiftKey ? 12 : 1); break;
      default: return;
    }
    e.preventDefault();
    this.focusDay(to);
  }

  onEscape(e: Event): void {
    // Só o calendário fecha, não um diálogo em volta dele.
    e.preventDefault();
    e.stopPropagation();
    this.close();
  }

  /** Keeps Tab inside the open calendar. */
  onOverlayTab(e: KeyboardEvent): void {
    if (e.key !== 'Tab') return;
    const overlay = e.currentTarget as HTMLElement;
    const stops = overlay.querySelectorAll<HTMLElement>('button:not([tabindex="-1"])');
    const [edge, target] = e.shiftKey ? [stops[0], stops[stops.length - 1]] : [stops[stops.length - 1], stops[0]];
    if (e.target !== edge) return;
    e.preventDefault();
    target.focus();
  }

  clear(e: MouseEvent): void {
    e.stopPropagation();
    this.host.nativeElement.querySelector<HTMLElement>('.iu-date-picker__field')?.focus(); // o botão some
    this.selectedDate.set(null);
    this.rangeStart.set(null);
    this.rangeEnd.set(null);
    this.dateChange.emit(null);
    this.rangeChange.emit({ start: null, end: null });
  }

  prevMonth(): void {
    if (this.viewMonth() === 0) {
      this.viewMonth.set(11);
      this.viewYear.update(y => y - 1);
    } else {
      this.viewMonth.update(m => m - 1);
    }
  }

  nextMonth(): void {
    if (this.viewMonth() === 11) {
      this.viewMonth.set(0);
      this.viewYear.update(y => y + 1);
    } else {
      this.viewMonth.update(m => m + 1);
    }
  }

  prevYear(): void { this.viewYear.update(y => y - 1); }
  nextYear(): void { this.viewYear.update(y => y + 1); }

  toggleYearView(): void { this.yearView.update(v => !v); }

  selectMonth(i: number): void {
    this.yearView.set(false);
    this.focusDay(addMonths(this.tabbableDate(), i - this.viewMonth()));
  }

  onDayClick(date: Date): void {
    if (this.isDisabled(date)) return;
    if (this.mode() === 'single') {
      this.selectedDate.set(date);
      this.dateChange.emit(date);
      this.close();
    } else {
      // Range selection: click 1 = start, click 2 = end
      const start = this.rangeStart();
      if (!start || (start && this.rangeEnd())) {
        // Start new range
        this.rangeStart.set(date);
        this.rangeEnd.set(null);
      } else if (date < start) {
        // Clicked before start → swap
        this.rangeStart.set(date);
        this.rangeEnd.set(null);
      } else {
        this.rangeEnd.set(date);
        this.rangeChange.emit({ start: this.rangeStart(), end: date });
        this.close();
      }
    }
  }

  onDayFocus(date: Date): void {
    this.focusedDate.set(date);
    this.hoverDate.set(date);
  }

  onDayHover(date: Date | null): void {
    this.hoverDate.set(date);
  }

  // ── Cell state helpers ──

  isToday(date: Date): boolean {
    const t = this._now;
    return date.getFullYear() === t.getFullYear() &&
           date.getMonth() === t.getMonth() &&
           date.getDate() === t.getDate();
  }

  isSelected(date: Date): boolean {
    if (this.mode() === 'single') {
      return this.sameDay(date, this.selectedDate());
    }
    return this.isRangeStart(date) || this.isRangeEnd(date);
  }

  isRangeStart(date: Date): boolean {
    return this.mode() === 'range' && this.sameDay(date, this.rangeStart());
  }

  isRangeEnd(date: Date): boolean {
    return this.mode() === 'range' && this.sameDay(date, this.rangeEnd());
  }

  isInRange(date: Date): boolean {
    if (this.mode() !== 'range') return false;
    const start = this.rangeStart();
    const end = this.rangeEnd() || this.hoverDate();
    if (!start || !end) return false;
    const [s, e] = start <= end ? [start, end] : [end, start];
    return date > s && date < e;
  }

  isDisabled(date: Date): boolean {
    const min = this.minDate();
    const max = this.maxDate();
    // O dia do limite vale inteiro, mesmo que `minDate` traga hora (`new Date()`).
    if (min && date < startOfDay(min)) return true;
    if (max && date > max) return true;
    return false;
  }

  formatAriaDate(date: Date): string {
    return date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }

  sameDay(a: Date, b: Date | null): boolean {
    if (!b) return false;
    return a.getFullYear() === b.getFullYear() &&
           a.getMonth() === b.getMonth() &&
           a.getDate() === b.getDate();
  }

  private fmt(date: Date): string {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
}
