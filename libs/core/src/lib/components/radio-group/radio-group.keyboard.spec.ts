import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RadioComponent } from '../radio/radio.component';
import { RadioGroupComponent } from './radio-group.component';

type MdRadioEl = HTMLElement & { checked: boolean; tabIndex: number };

/**
 * `@material/web`'s real `md-radio` (NOT mocked here, unlike the other
 * radio-group specs) groups siblings for Tab/arrow-key navigation by their
 * `name` attribute (`SingleSelectionController`, which reads
 * `this.host.getAttribute('name')` and does `document.querySelectorAll`).
 * `iu-radio-group` previously never gave its projected `iu-radio`s a shared
 * `name` — each kept the `name` input's default `''` — so every option was
 * its own isolated "group of one": a separate Tab stop, and the arrow-key
 * handler's sibling list was always just itself (nothing to move to).
 *
 * Dispatching a real `keydown`/`focus` on the rendered `md-radio` (instead
 * of calling `select()`/`onChange()` by hand) is what actually exercises
 * `SingleSelectionController`, which is where the bug lives.
 */
describe('iu-radio-group — native Tab/arrow-key grouping (real md-radio, not mocked)', () => {
  @Component({
    standalone: true,
    imports: [RadioGroupComponent, RadioComponent],
    template: `
      <iu-radio-group [value]="'red'">
        <iu-radio value="red" label="Red"></iu-radio>
        <iu-radio value="blue" label="Blue"></iu-radio>
      </iu-radio-group>
    `,
  })
  class HostRadioGroup {}

  let fixture: ComponentFixture<HostRadioGroup>;
  let radios: NodeListOf<MdRadioEl>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostRadioGroup] }).compileComponents();
    fixture = TestBed.createComponent(HostRadioGroup);
    fixture.detectChanges();
    // SingleSelectionController sets up its root/tabindex bookkeeping in a
    // queued microtask on connect (see its `hostConnected`).
    await Promise.resolve();
    await Promise.resolve();
    fixture.detectChanges();
    radios = fixture.nativeElement.querySelectorAll('md-radio');
  });

  it('projects a shared, non-empty name onto every option', () => {
    expect(radios.length).toBe(2);
    const names = Array.from(radios).map((r) => r.getAttribute('name'));
    expect(names[0]).toBeTruthy();
    expect(names[0]).toBe(names[1]);
  });

  it('is a single Tab stop: only the checked option is tabbable, not every option', () => {
    expect(radios[0].tabIndex).toBe(0);
    expect(radios[1].tabIndex).toBe(-1);
  });

  it('a real ArrowDown keydown on the checked option moves selection and updates the form value — no manual select() call', async () => {
    const groupDebugEl = fixture.debugElement.children[0];
    const group = groupDebugEl.componentInstance as RadioGroupComponent;
    expect(group.value()).toBe('red');

    radios[0].focus();
    radios[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    await Promise.resolve();
    fixture.detectChanges();

    expect(radios[1].checked).toBe(true);
    expect(radios[0].checked).toBe(false);
    expect(group.value()).toBe('blue');
  });
});
