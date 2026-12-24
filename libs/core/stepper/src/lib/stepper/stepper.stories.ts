import type { Meta, StoryObj } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormField, email, form, required } from '@angular/forms/signals';
import { InputComponent } from 'ng-m3/input';
import { StepperComponent, StepperStep } from './stepper.component';

const CHECKOUT_STEPS: StepperStep[] = [
  { label: 'Cart', icon: 'shopping_cart', description: 'Review your items' },
  { label: 'Shipping', icon: 'local_shipping', description: 'Enter delivery address' },
  { label: 'Payment', icon: 'payment', description: 'Payment details' },
  { label: 'Confirm', icon: 'check_circle', description: 'Review and place order' },
];

/** Each step lists its fields; Next stops at an invalid step and focuses the field. */
@Component({
  selector: 'iu-story-stepper-form',
  imports: [StepperComponent, InputComponent, FormField],
  template: `
    <iu-stepper [steps]="steps" [(activeStep)]="step" (finished)="sent.set(true)">
      @switch (step()) {
        @case (0) {
          <iu-input label="Name" [formField]="f.name" />
        }
        @case (1) {
          <iu-input label="Email" type="email" [formField]="f.email" />
        }
        @case (2) {
          <iu-input label="Notes" [formField]="f.notes" />
        }
        @case (3) {
          <p>{{ f.name().value() }}, {{ f.email().value() }}</p>
        }
      }
    </iu-stepper>
    @if (sent()) {
      <p role="status">Sent</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LinearFormStory {
  protected readonly step = signal(0);
  protected readonly sent = signal(false);
  protected readonly f = form(signal({ name: '', email: '', notes: '' }), (path) => {
    required(path.name, { message: 'Enter your name' });
    required(path.email, { message: 'Enter your email' });
    email(path.email, { message: 'Enter a valid email' });
  });
  protected readonly steps: StepperStep[] = [
    { label: 'Name', fields: [this.f.name] },
    { label: 'Email', fields: [this.f.email] },
    { label: 'Notes', optional: true, fields: [this.f.notes] },
    { label: 'Review' },
  ];
}

/** No form: `invalid` says whether the step can be left. */
@Component({
  selector: 'iu-story-stepper-plain',
  imports: [StepperComponent],
  template: `
    <iu-stepper [steps]="steps()" [(activeStep)]="step" (refused)="refused.set(true)">
      @if (step() === 0) {
        <label>
          <input
            type="checkbox"
            [checked]="accepted()"
            [attr.aria-invalid]="(refused() && !accepted()) || null"
            (change)="accepted.set(!accepted())"
          />
          I accept the terms
        </label>
      } @else {
        <p>All set.</p>
      }
    </iu-stepper>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class WithoutFormStory {
  protected readonly step = signal(0);
  protected readonly accepted = signal(false);
  protected readonly refused = signal(false);
  protected readonly steps = computed<StepperStep[]>(() => [
    { label: 'Terms', invalid: !this.accepted() },
    { label: 'Done' },
  ]);
}

const meta: Meta<StepperComponent> = {
  title: 'Core/Stepper',
  component: StepperComponent,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    mode: { control: 'select', options: ['linear', 'free'] },
  },
  args: { steps: CHECKOUT_STEPS, activeStep: 1, showControls: false },
};

export default meta;
type Story = StoryObj<StepperComponent>;

export const Default: Story = {};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
};

/** Current, completed, with error and optional at the same time. */
export const States: Story = {
  args: {
    steps: [
      { label: 'Account' },
      { label: 'Address', hasError: true },
      { label: 'Payment' },
      { label: 'Gift note', optional: true },
      { label: 'Review' },
    ],
    activeStep: 2,
    mode: 'free',
    showControls: true,
  },
};

export const LinearForm: Story = {
  render: () => ({
    template: `<iu-story-stepper-form />`,
    moduleMetadata: { imports: [LinearFormStory] },
  }),
};

export const WithoutForm: Story = {
  render: () => ({
    template: `<iu-story-stepper-plain />`,
    moduleMetadata: { imports: [WithoutFormStory] },
  }),
};

/** Below 600px the steps stack; open it on a narrow viewport. */
export const Narrow: Story = {
  ...States,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
