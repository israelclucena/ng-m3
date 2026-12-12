/**
 * Mirrors README.md block `quick-start-named-imports` (section "🚀 Quick
 * Start", "3. Named imports"). Keep byte-for-byte identical to the fenced
 * block between the markers below — see quick-start-component.spec.ts for
 * why. This block has no template to mount, so the test just asserts every
 * named export the README advertises actually exists on the package.
 */

/* eslint-disable @nx/enforce-module-boundaries -- mirrors how an external consumer (not this library) imports from the package */
// README-EXAMPLE:START
import {
  ButtonComponent,
  CardComponent,
  DataTableComponent,
  SearchComponent,
  ThemeService,
  SnackbarService,
} from '@israelclucena/core';
// README-EXAMPLE:END
/* eslint-enable @nx/enforce-module-boundaries */

describe('README example: quick-start-named-imports', () => {
  it('compiles: every name is a real export of @israelclucena/core', () => {
    expect(ButtonComponent).toBeTruthy();
    expect(CardComponent).toBeTruthy();
    expect(DataTableComponent).toBeTruthy();
    expect(SearchComponent).toBeTruthy();
    expect(ThemeService).toBeTruthy();
    expect(SnackbarService).toBeTruthy();
  });
});
