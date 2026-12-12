/**
 * Mirrors README.md block `quick-start-component` (section "🚀 Quick Start",
 * "1. Import a component"). Keep this text byte-for-byte identical to the
 * fenced block in libs/core/README.md between the markers below — the
 * `check-readme-examples.mjs` script diffs the two and fails the build if
 * they drift, so the published README never shows code that doesn't compile.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';

/* eslint-disable @nx/enforce-module-boundaries, @angular-eslint/component-selector -- mirrors how an external consumer (not this library) imports and names things */
// README-EXAMPLE:START
import { Component } from '@angular/core';
import { ButtonComponent, CardComponent, DataTableComponent } from '@israelclucena/core';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [ButtonComponent, CardComponent, DataTableComponent],
  template: `
    <iu-card>
      <h2>Welcome to Israel UI</h2>

      <iu-button variant="primary" (clicked)="onAction()">
        Get Started
      </iu-button>

      <iu-button variant="outlined">
        Learn More
      </iu-button>
    </iu-card>
  `
})
export class ExampleComponent {
  onAction() {
    console.log('Action!');
  }
}
// README-EXAMPLE:END
/* eslint-enable @nx/enforce-module-boundaries, @angular-eslint/component-selector */

describe('README example: quick-start-component', () => {
  let fixture: ComponentFixture<ExampleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ExampleComponent] }).compileComponents();
    fixture = TestBed.createComponent(ExampleComponent);
    fixture.detectChanges();
  });

  it('compiles and mounts', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders both buttons', () => {
    const buttons = fixture.nativeElement.querySelectorAll('iu-button');
    expect(buttons.length).toBe(2);
  });
});
