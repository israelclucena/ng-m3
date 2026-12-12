/**
 * Mirrors README.md block `utilities-debounced-signal` (section "🛠️
 * Utilities"). The two README-EXAMPLE marker regions below, joined with a
 * blank line, must be byte-for-byte identical to the fenced block in
 * libs/core/README.md — check-readme-examples.mjs diffs them and fails the
 * build if they drift. The README fragment is a snippet meant to live
 * "inside a component or service", so this wraps it in a real injectable
 * class and supplies the `search` method it calls (not part of the README
 * fragment itself).
 */
import { Injectable, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

/* eslint-disable @nx/enforce-module-boundaries -- mirrors how an external consumer (not this library) imports from the package */
// README-EXAMPLE:START
import { debouncedSignal } from '@israelclucena/core';
// README-EXAMPLE:END
/* eslint-enable @nx/enforce-module-boundaries */

@Injectable({ providedIn: 'root' })
class ReadmeDebouncedSignalExample {
  search(query: string): string[] {
    return query ? [query] : [];
  }

  // README-EXAMPLE:START
  // In a component or service (injection context required)
  readonly rawQuery = signal('');
  readonly query = debouncedSignal(this.rawQuery, 300);
  readonly results = computed(() => this.search(this.query()));
  // README-EXAMPLE:END
}

describe('README example: utilities-debounced-signal', () => {
  it('compiles and runs: debouncedSignal mirrors the source and results stays in sync', () => {
    const instance = TestBed.runInInjectionContext(() => new ReadmeDebouncedSignalExample());
    expect(instance.query()).toBe('');
    expect(instance.results()).toEqual([]);
  });
});
