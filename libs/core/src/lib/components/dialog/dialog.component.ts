import '@material/web/dialog/dialog.js';
import '@material/web/button/text-button.js';
import '@material/web/button/filled-button.js';
import '@material/web/icon/icon.js';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';

export type DialogType = 'alert' | 'simple';

/**
 * IU Dialog — Angular wrapper over @material/web md-dialog.
 *
 * Usage:
 *   <iu-dialog [open]="showDialog()" headline="Confirm" (closed)="showDialog.set(false)">
 *     <p slot="content">Are you sure?</p>
 *     <div slot="actions">
 *       <iu-button variant="text" label="Cancel" (clicked)="showDialog.set(false)"></iu-button>
 *       <iu-button variant="primary" label="OK" (clicked)="confirm()"></iu-button>
 *     </div>
 *   </iu-dialog>
 *
 * Slots:
 *   - content  → dialog body
 *   - actions  → footer action buttons
 *
 * Content without one of these `slot` attributes is not shown.
 */
@Component({
  selector: 'iu-dialog',
  standalone: true,
  templateUrl: './dialog.component.html',
  styleUrl: './dialog.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DialogComponent {
  private readonly dialog = viewChild<ElementRef<HTMLElement & { updateComplete?: Promise<unknown> }>>('dialog');

  // --- Inputs ---
  /** Whether the dialog is open */
  open = input<boolean>(false);

  /** Dialog headline / title */
  headline = input<string>('');

  /** Supporting text (appears under headline if no content slot) */
  supportingText = input<string>('');

  /**
   * 'simple' closes with Esc or a click outside. 'alert' doesn't: only your own
   * buttons close it, so always give it at least one in `slot="actions"`.
   */
  type = input<DialogType>('simple');

  /** Material icon name for the headline icon */
  icon = input<string>('');

  // --- Outputs ---
  /** Emitted when the dialog opens */
  opened = output<void>();

  /** Emitted when the dialog closes (with returnValue) */
  closed = output<string>();

  // --- Computed ---
  hasIcon = computed(() => !!this.icon());
  hasHeadline = computed(() => !!this.headline());
  hasSupportingText = computed(() => !!this.supportingText());

  hostClass = computed(() => {
    const c = ['iu-dialog', `iu-dialog--${this.type()}`];
    return c.join(' ');
  });

  constructor() {
    // Cancelar o `cancel` não basta: no Chrome, o segundo Esc seguido fecha o
    // <dialog> sem perguntar. `closedby="none"` desliga esse caminho.
    afterRenderEffect(() => {
      const alert = this.type() === 'alert';
      const host = this.dialog()?.nativeElement;
      host?.updateComplete?.then(() => {
        const native = host.shadowRoot?.querySelector('dialog');
        if (alert) native?.setAttribute('closedby', 'none');
        else native?.removeAttribute('closedby');
      });
    });
  }

  /** Esc or a click outside. */
  onCancel(e: Event): void {
    if (this.type() === 'alert' && e.target === e.currentTarget) e.preventDefault();
  }

  onOpened(): void {
    this.opened.emit();
  }

  onClosed(e: Event): void {
    const dialog = e.target as HTMLElement & { returnValue?: string };
    this.closed.emit(dialog.returnValue ?? '');
  }
}
