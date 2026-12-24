/** O que um `md-*` associado a formulário e um controle nativo têm em comum. */
type FormControl = HTMLElement & { type?: string; form?: HTMLFormElement | null; disabled?: boolean; softDisabled?: boolean };

/** Tipos de campo que, sem botão de envio, só enviam quando há um único deles no formulário. */
const TEXT_TYPES = new Set([
  'text', 'search', 'tel', 'url', 'email', 'password', 'number',
  'date', 'month', 'week', 'time', 'datetime-local',
]);

/**
 * Enter num controle do `@material/web` envia o formulário em volta, como num
 * `<input>` nativo. O `<input>` de verdade mora no shadow DOM, fora do
 * formulário, e por isso o navegador não faz isso sozinho.
 *
 * Ligar no `(keydown)` do próprio elemento `md-*`.
 */
export function submitFormOnEnter(event: KeyboardEvent): void {
  // 229: no Safari, o Enter que confirma a composição chega já sem `isComposing`.
  if (event.key !== 'Enter' || event.repeat || event.isComposing || event.keyCode === 229) return;
  const control = event.currentTarget as FormControl | null;
  const form = control?.form;
  // Enter num botão dentro do campo (ex.: mostrar a senha) é do botão.
  if (!form || event.target !== control || control.type === 'textarea') return;
  // Depois de todos os listeners: um `preventDefault()` da página cancela o envio.
  setTimeout(() => {
    if (!event.defaultPrevented) submitImplicitly(form);
  });
}

function submitImplicitly(form: HTMLFormElement): void {
  const controls = Array.from(form.elements) as FormControl[];
  const button = controls.find((el) => el.type === 'submit');
  if (button) {
    if (button.disabled || button.softDisabled || button.matches(':disabled')) return;
    // O clique vai no <button> de dentro do `md-*`: no elemento de fora, ele
    // também levaria o foco para o botão, o que o envio nativo não faz.
    (button.shadowRoot?.querySelector('button') ?? button).click();
    return;
  }
  const textFields = controls.filter((el) => el.localName !== 'textarea' && TEXT_TYPES.has(el.type ?? ''));
  if (textFields.length <= 1) form.requestSubmit();
}
