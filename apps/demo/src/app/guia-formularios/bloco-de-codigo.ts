import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

/** Código com botão de copiar. */
@Component({
  selector: 'app-bloco-de-codigo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="copiar()" [attr.aria-label]="'Copiar código: ' + nome()">
      {{ aviso() || 'Copiar' }}
    </button>
    <pre tabindex="0" role="region" [attr.aria-label]="'Código: ' + nome()"><code>{{ codigo() }}</code></pre>
    <span class="visually-hidden" aria-live="polite">{{ aviso() }}</span>
  `,
  styles: `
    :host { display: block; position: relative; min-width: 0; }
    pre {
      margin: 0;
      padding: 48px 16px 16px;
      border-radius: 12px;
      background: var(--md-sys-color-surface-container-high, #ece6f0);
      color: var(--md-sys-color-on-surface, #1d1b20);
      font: 0.8125rem/1.55 'Roboto Mono', ui-monospace, monospace;
      overflow-x: auto;
    }
    code { font: inherit; }
    button {
      position: absolute;
      top: 8px;
      right: 8px;
      min-height: 32px;
      padding: 0 12px;
      border: 1px solid var(--md-sys-color-outline, #79747e);
      border-radius: 8px;
      background: var(--md-sys-color-surface, #fffbfe);
      color: var(--md-sys-color-on-surface, #1d1b20);
      font: 500 0.8125rem 'Roboto', sans-serif;
      cursor: pointer;
    }
    button:focus-visible, pre:focus-visible {
      outline: 2px solid var(--md-sys-color-primary, #6750a4);
      outline-offset: 2px;
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  `,
})
export class BlocoDeCodigoComponent {
  readonly nome = input.required<string>();
  readonly codigo = input.required<string>();
  protected readonly aviso = signal('');

  protected async copiar(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.codigo());
      this.aviso.set('Copiado');
    } catch {
      this.aviso.set('Não deu para copiar');
    }
    setTimeout(() => this.aviso.set(''), 2000);
  }
}
