/**
 * Mirrors README.md block `stepper-form` (section "Stepper"). Keep
 * byte-for-byte identical to the fenced block (modulo indentation) — checked by
 * scripts/check-readme-examples.mjs.
 */
import { TestBed } from '@angular/core/testing';
/* eslint-disable @angular-eslint/component-selector -- mirrors how an external consumer (not this library) names things */
// README-EXAMPLE:START
import { Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { InputComponent } from 'ng-m3/input';
import { StepperComponent, StepperStep } from 'ng-m3/stepper';

@Component({
  selector: 'app-sign-up',
  imports: [StepperComponent, InputComponent, FormField],
  template: `
    <iu-stepper [steps]="steps" [(activeStep)]="step" (finished)="send()">
      @switch (step()) {
        @case (0) { <iu-input label="Name" [formField]="f.name" /> }
        @case (1) { <iu-input label="City" [formField]="f.city" /> }
        @case (2) { <p>{{ f.name().value() }}, {{ f.city().value() }}</p> }
      }
    </iu-stepper>
  `,
})
export class SignUpComponent {
  readonly step = signal(0);
  readonly sent = signal(false);
  readonly f = form(signal({ name: '', city: '' }), (path) => {
    required(path.name, { message: 'Enter your name' });
    required(path.city, { message: 'Enter your city' });
  });
  readonly steps: StepperStep[] = [
    { label: 'You', fields: [this.f.name] },
    { label: 'Address', fields: [this.f.city] },
    { label: 'Review' },
  ];

  send() {
    this.sent.set(true);
  }
}
// README-EXAMPLE:END
/* eslint-enable @angular-eslint/component-selector */

describe('README example: stepper-form', () => {
  it('holds the user on an invalid step and finishes once every step is valid', () => {
    const fixture = TestBed.createComponent(SignUpComponent);
    const { step, sent, f } = fixture.componentInstance;
    const el: HTMLElement = fixture.nativeElement;
    const advance = () => {
      el.querySelector<HTMLElement>('.iu-stepper__nav iu-button:last-child > *')?.click();
      fixture.detectChanges();
    };
    fixture.detectChanges();

    advance();
    expect(step()).toBe(0);
    expect(f.name().touched()).toBe(true);

    f.name().value.set('Ana');
    advance();
    f.city().value.set('Lisboa');
    advance();
    expect(step()).toBe(2);
    expect(sent()).toBe(false);
    advance();
    expect(sent()).toBe(true);
  });
});
