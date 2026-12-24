/**
 * Mirrors README.md block `data-table-selection` (section "Data table"). Keep
 * byte-for-byte identical to the fenced block (modulo indentation) — checked by
 * scripts/check-readme-examples.mjs.
 */
import { TestBed } from '@angular/core/testing';
/* eslint-disable @angular-eslint/component-selector -- mirrors how an external consumer (not this library) names things */
// README-EXAMPLE:START
import { Component, signal } from '@angular/core';
import { DataTableColumn, DataTableComponent } from 'ng-m3/data-table';

interface Order {
  id: number;
  customer: string;
  paid: boolean;
}

@Component({
  selector: 'app-orders',
  imports: [DataTableComponent],
  template: `
    <button type="button" [disabled]="!selected().size" (click)="markAsPaid()">
      Mark {{ selected().size }} as paid
    </button>
    <iu-data-table
      caption="Orders"
      [columns]="columns"
      [data]="orders()"
      [selectable]="true"
      [trackBy]="byId"
      [(selected)]="selected"
    />
  `,
})
export class OrdersComponent {
  readonly columns: DataTableColumn<Order>[] = [
    { key: 'id', label: 'Order', sortable: true, format: (id) => `#${id}` },
    { key: 'customer', label: 'Customer', sortable: true },
    { key: 'paid', label: 'Paid', format: (paid) => (paid ? 'Yes' : 'No') },
  ];
  readonly orders = signal<Order[]>([
    { id: 1, customer: 'Ana', paid: false },
    { id: 2, customer: 'Bruno', paid: false },
  ]);
  readonly selected = signal<ReadonlySet<number>>(new Set());
  readonly byId = (order: Order) => order.id;

  markAsPaid() {
    const ids = this.selected();
    this.orders.update((orders) => orders.map((o) => (ids.has(o.id) ? { ...o, paid: true } : o)));
    this.selected.set(new Set());
  }
}
// README-EXAMPLE:END
/* eslint-enable @angular-eslint/component-selector */

describe('README example: data-table-selection', () => {
  it('marks the selected order as paid and clears the selection', () => {
    const fixture = TestBed.createComponent(OrdersComponent);
    const el: HTMLElement = fixture.nativeElement;
    fixture.componentInstance.selected.set(new Set([2]));
    fixture.detectChanges();

    el.querySelector('button')?.click();
    fixture.detectChanges();

    const paid = Array.from(el.querySelectorAll('[data-label="Paid"]')).map((cell) => cell.textContent?.trim());
    expect(paid).toEqual(['No', 'Yes']);
    expect(fixture.componentInstance.selected().size).toBe(0);
  });
});
