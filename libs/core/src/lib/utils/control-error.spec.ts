import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { linkErrorToControl } from './control-error';

@Component({
  selector: 'lib-test-control-error',
  standalone: true,
  template: `<div #host></div>`,
})
class HostComponent {
  readonly host = viewChild<ElementRef<HTMLElement>>('host');
  readonly invalid = signal(false);
  readonly message = signal('');

  constructor() {
    linkErrorToControl({
      host: this.host,
      control: 'input',
      invalid: this.invalid,
      message: this.message,
    });
  }
}

describe('linkErrorToControl', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HTMLElement & { updateComplete?: Promise<unknown> };

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.nativeElement.querySelector('div');
  });

  const renderizarControle = () => {
    const input = document.createElement('input');
    host.attachShadow({ mode: 'open' }).appendChild(input);
    return input;
  };
  const errar = (mensagem: string) => {
    fixture.componentInstance.invalid.set(true);
    fixture.componentInstance.message.set(mensagem);
    fixture.detectChanges();
  };
  const descricao = (input: HTMLInputElement) =>
    (input.getRootNode() as ShadowRoot).getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent;

  it('aponta para a mensagem dentro da mesma árvore do controle, e desfaz ao corrigir', () => {
    const input = renderizarControle();
    errar('Obrigatório.');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(descricao(input)).toBe('Obrigatório.');

    fixture.componentInstance.message.set('Curto demais.');
    fixture.detectChanges();
    expect(descricao(input)).toBe('Curto demais.');

    fixture.componentInstance.invalid.set(false);
    fixture.detectChanges();
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.hasAttribute('aria-describedby')).toBe(false);
  });

  it('erro sem mensagem marca inválido e não cria descrição vazia', () => {
    const input = renderizarControle();
    errar('');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.hasAttribute('aria-describedby')).toBe(false);
  });

  it('espera o controle que ainda não renderizou', async () => {
    let concluir: () => void = () => undefined;
    host.updateComplete = new Promise<void>((resolve) => (concluir = resolve));
    errar('Obrigatório.');
    const input = renderizarControle();
    concluir();
    await host.updateComplete;
    await Promise.resolve();
    expect(descricao(input)).toBe('Obrigatório.');
  });
});
