import { submitFormOnEnter } from './submit-on-enter';

/** O jsdom não associa elementos `md-*` ao formulário; a associação de verdade é conferida no navegador. */
describe('submitFormOnEnter', () => {
  let form: HTMLFormElement;
  let field: HTMLElement;
  let submitted: jest.Mock;

  beforeEach(() => {
    jest.useFakeTimers();
    submitted = jest.fn((e: Event) => e.preventDefault());
    form = document.createElement('form');
    form.addEventListener('submit', submitted);
    document.body.appendChild(form);
    field = document.createElement('div');
    Object.assign(field, { form, type: 'text' });
    field.addEventListener('keydown', submitFormOnEnter);
    form.appendChild(field);
  });

  afterEach(() => {
    form.remove();
    jest.useRealTimers();
  });

  const enter = (init: KeyboardEventInit = {}, target: Element = field) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...init }));
    jest.runAllTimers();
  };

  it('clica no primeiro botão de envio, uma vez', () => {
    form.insertAdjacentHTML('beforeend', '<button type="button">A</button><button>B</button><button>C</button>');
    const clicks: string[] = [];
    form.addEventListener('click', (e) => clicks.push((e.target as HTMLElement).textContent ?? ''));
    enter();
    expect(clicks).toEqual(['B']);
    expect(submitted).toHaveBeenCalledTimes(1);
  });

  it('botão de envio desabilitado impede o envio, mesmo com outro habilitado depois', () => {
    form.insertAdjacentHTML('beforeend', '<button disabled>B</button><button>C</button>');
    enter();
    expect(submitted).not.toHaveBeenCalled();
  });

  it('sem botão: envia com um campo de texto, não com dois', () => {
    form.insertAdjacentHTML('beforeend', '<input /><input type="checkbox" /><textarea></textarea>');
    enter();
    expect(submitted).toHaveBeenCalledTimes(1);

    form.insertAdjacentHTML('beforeend', '<input type="email" />');
    enter();
    expect(submitted).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['durante a composição de texto', { isComposing: true }],
    ['ao confirmar a composição no Safari', { keyCode: 229 }],
    ['com a tecla segurada', { repeat: true }],
    ['com outra tecla', { key: 'a' }],
  ])('não envia %s', (_name, init) => {
    enter(init);
    expect(submitted).not.toHaveBeenCalled();
  });

  it('não envia em textarea nem fora de formulário', () => {
    Object.assign(field, { type: 'textarea' });
    enter();
    Object.assign(field, { type: 'text', form: null });
    enter();
    expect(submitted).not.toHaveBeenCalled();
  });

  it('não envia quando o Enter é num botão dentro do campo', () => {
    const inner = field.appendChild(document.createElement('button'));
    inner.type = 'button';
    enter({}, inner);
    expect(submitted).not.toHaveBeenCalled();
  });

  it('preventDefault() em quem está em volta cancela o envio', () => {
    form.addEventListener('keydown', (e) => e.preventDefault());
    enter();
    expect(submitted).not.toHaveBeenCalled();
  });
});
