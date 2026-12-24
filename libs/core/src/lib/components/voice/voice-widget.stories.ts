import type { Meta, StoryObj } from '@storybook/angular';
import { VoiceWidgetComponent } from '@israel-ui/core';

const meta: Meta<VoiceWidgetComponent> = {
  title: 'Components/VoiceWidget',
  component: VoiceWidgetComponent,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
};
export default meta;
type Story = StoryObj<VoiceWidgetComponent>;

export const Default: Story = {};

export const InContainer: Story = {
  decorators: [
    (story) => ({
      ...story(),
      template: `<div style="padding:2rem;background:var(--md-sys-color-surface-container);color:var(--md-sys-color-on-surface);border-radius:12px;">
        <iu-voice-widget />
      </div>`,
    }),
  ],
};

export const DarkBackground: Story = {
  decorators: [
    (story) => ({
      ...story(),
      template: `<div class="dark-theme" style="background:var(--md-sys-color-surface);color:var(--md-sys-color-on-surface);padding:2rem;border-radius:12px;">
        <iu-voice-widget />
      </div>`,
    }),
  ],
};
