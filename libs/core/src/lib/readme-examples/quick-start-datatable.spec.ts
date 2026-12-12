/**
 * Mirrors README.md block `quick-start-datatable` (section "🚀 Quick Start",
 * "2. DataTable example"). Keep byte-for-byte identical to the fenced block
 * between the markers below — see quick-start-component.spec.ts for why.
 */
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

/* eslint-disable @nx/enforce-module-boundaries -- mirrors how an external consumer (not this library) imports from the package */
// README-EXAMPLE:START
import { DataTableComponent, DataTableColumn } from '@israelclucena/core';

interface User {
  id: number;
  name: string;
  email: string;
}

@Component({
  standalone: true,
  imports: [DataTableComponent],
  template: `
    <iu-data-table
      [data]="users"
      [columns]="columns"
      [pageSize]="10"
    />
  `
})
export class UsersComponent {
  users: User[] = [
    { id: 1, name: 'Israel Lucena', email: 'israel@example.com' },
    { id: 2, name: 'Jane Doe', email: 'jane@example.com' },
  ];

  columns: DataTableColumn<User>[] = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email' },
  ];
}
// README-EXAMPLE:END
/* eslint-enable @nx/enforce-module-boundaries */

describe('README example: quick-start-datatable', () => {
  let fixture: ComponentFixture<UsersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [UsersComponent] }).compileComponents();
    fixture = TestBed.createComponent(UsersComponent);
    fixture.detectChanges();
  });

  it('compiles and mounts', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the data table with the two seeded users', () => {
    const rows = fixture.nativeElement.querySelectorAll('iu-data-table tbody tr');
    expect(rows.length).toBe(2);
  });
});
