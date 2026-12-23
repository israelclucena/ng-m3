import { TestBed } from '@angular/core/testing';
/* eslint-disable @angular-eslint/component-selector -- mirrors how an external consumer (not this library) names things */
// README-EXAMPLE:START
import { Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { CheckboxComponent, InputComponent } from 'ng-m3';

@Component({
  selector: 'app-signup',
  imports: [FormField, InputComponent, CheckboxComponent],
  template: `
    <form (submit)="submit($event)" novalidate>
      <iu-input label="Name" [formField]="f.name" />
      <iu-checkbox label="I accept the terms" [formField]="f.terms" />
      <button type="submit">Send</button>
    </form>
  `,
})
export class SignupComponent {
  readonly model = signal({ name: '', terms: false });
  readonly f = form(this.model, (path) => {
    required(path.name, { message: 'Enter your name' });
    required(path.terms, { message: 'Accept the terms' });
  });

  submit(event: Event) {
    event.preventDefault();
    this.f().markAsTouched();
    this.f().errorSummary()[0]?.fieldTree().focusBoundControl();
  }
}
// README-EXAMPLE:END
/* eslint-enable @angular-eslint/component-selector */

describe('README: Form controls', () => {
  it('submeter vazio mostra o erro dos dois campos, sem ligação manual', () => {
    const fixture = TestBed.createComponent(SignupComponent);
    const host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    host.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();

    const input = host.querySelector<HTMLElement & { errorText: string }>('md-outlined-text-field');
    expect(input?.errorText).toBe('Enter your name');
    expect(host.querySelector('.iu-checkbox__error')?.textContent).toBe('Accept the terms');
  });
});
