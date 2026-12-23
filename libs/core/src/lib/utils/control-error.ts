import { ElementRef, Signal, afterRenderEffect } from '@angular/core';

const DESCRIPTION_ID = 'iu-error';

type LitHost = HTMLElement & { updateComplete?: Promise<unknown> };

/**
 * Liga o estado de erro ao controle que recebe o foco dentro de um `md-*`.
 *
 * O controle real (`<input>`, `role="combobox"`) mora no shadow DOM, e um
 * `aria-describedby` só enxerga ids da própria árvore: apontar para a mensagem
 * que está do lado de fora não chega ao leitor de tela. Por isso a mensagem é
 * repetida, escondida, na mesma árvore do controle — é o que o próprio
 * `@material/web` faz no campo de texto.
 *
 * Sem `message`, só `aria-invalid` é escrito (o `md-*` já cuida da descrição).
 * Precisa de contexto de injeção.
 */
export function linkErrorToControl(options: {
  host: Signal<ElementRef<HTMLElement> | undefined>;
  /** Seletor, dentro do shadow DOM, do(s) controle(s) que recebem foco. */
  control: string;
  invalid: Signal<boolean>;
  message?: Signal<string>;
}): void {
  const apply = (host: LitHost): boolean => {
    const root = host.shadowRoot;
    const controls = root?.querySelectorAll(options.control);
    if (!root || !controls?.length) return false;

    const message = options.invalid() ? options.message?.() : '';
    if (message) descriptionIn(root).textContent = message;

    controls.forEach((control) => {
      setOrRemove(control, 'aria-invalid', options.invalid() ? 'true' : null);
      if (options.message) {
        setOrRemove(control, 'aria-describedby', message ? DESCRIPTION_ID : null);
      }
    });
    return true;
  };

  afterRenderEffect(() => {
    const host = options.host()?.nativeElement as LitHost | undefined;
    // Lidos aqui para o efeito acompanhar os dois mesmo se o `md-*` ainda não
    // renderizou — a primeira renderização dele é assíncrona.
    options.invalid();
    options.message?.();
    if (host && !apply(host)) void host.updateComplete?.then(() => apply(host));
  });
}

function descriptionIn(root: ShadowRoot): HTMLElement {
  const existing = root.getElementById(DESCRIPTION_ID);
  if (existing) return existing;
  const created = root.ownerDocument.createElement('span');
  created.id = DESCRIPTION_ID;
  created.hidden = true;
  root.appendChild(created);
  return created;
}

function setOrRemove(element: Element, name: string, value: string | null): void {
  if (value === null) element.removeAttribute(name);
  else element.setAttribute(name, value);
}
