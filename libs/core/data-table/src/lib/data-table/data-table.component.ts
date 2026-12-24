import {
  CUSTOM_ELEMENTS_SCHEMA,
  ChangeDetectionStrategy,
  Component,
  Injector,
  TemplateRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

export type SortDirection = 'asc' | 'desc' | 'none';

export interface DataTableColumn<T = any> {
  /** Unique key matching the data property */
  key: string;
  /** Display header label; below 600px it labels the value inside the card */
  label: string;
  /** Whether this column is sortable */
  sortable?: boolean;
  /** Optional width (CSS value) */
  width?: string;
  /** Optional cell formatter */
  format?: (value: any, row: T) => string;
  /** Text alignment */
  align?: 'start' | 'center' | 'end';
}

export interface SortState {
  column: string;
  direction: SortDirection;
}

export interface PageEvent {
  pageIndex: number;
  pageSize: number;
  length: number;
}

/** What `cellTemplate` receives for each cell. */
export interface DataTableCellContext<T> {
  $implicit: T;
  column: DataTableColumn<T>;
  /** The value already formatted by `column.format` */
  text: string;
}

/** Every text the table writes on its own, besides `emptyMessage` and `filterPlaceholder`. */
export interface DataTableLabels<T = unknown> {
  clearFilter: string;
  /** Header of the selection column */
  select: string;
  selectAll: string;
  /** Accessible name of the row checkbox; say which row it is */
  selectRow: (row: T) => string;
  /** Header of the actions column */
  actions: string;
  loading: string;
  /** Sort picker shown below 600px, where there is no header to click */
  sortBy: string;
  unsorted: string;
  ascending: string;
  descending: string;
  firstPage: string;
  previousPage: string;
  nextPage: string;
  lastPage: string;
  /** `start` and `end` are 1-based; all three are 0 when there are no rows */
  range: (start: number, end: number, total: number) => string;
}

const DEFAULT_LABELS: DataTableLabels = {
  clearFilter: 'Clear filter',
  select: 'Select',
  selectAll: 'Select all rows on this page',
  selectRow: () => 'Select row',
  actions: 'Actions',
  loading: 'Loading…',
  sortBy: 'Sort by',
  unsorted: 'Default order',
  ascending: 'ascending',
  descending: 'descending',
  firstPage: 'First page',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  lastPage: 'Last page',
  range: (start, end, total) => (total ? `${start}–${end} of ${total}` : '0 results'),
};

/**
 * DataTable — sorting, filtering, pagination, row selection, loading and empty
 * states. Below 600px each row becomes a card.
 *
 * Sorting, filtering and pagination run over the rows in `data`; there is no
 * server-side mode. Only `md-checkbox` is registered from `@material/web`.
 *
 * @example
 * ```html
 * <iu-data-table [columns]="columns" [data]="users()" [pageSize]="10" />
 * ```
 *
 * @example Selection: the bulk action lives in the page and reads `selected`
 * ```html
 * <iu-data-table
 *   [columns]="columns"
 *   [data]="users()"
 *   [selectable]="true"
 *   [trackBy]="byId"
 *   [(selected)]="selectedIds"
 * />
 * ```
 */
@Component({
  selector: 'iu-data-table',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './data-table.component.html',
  styleUrl: './data-table.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DataTableComponent<T extends Record<string, any> = Record<string, any>, K = unknown> {
  private readonly injector = inject(Injector);

  // --- Data ---
  /** Column definitions */
  columns = input.required<DataTableColumn<T>[]>();
  /** Data rows */
  data = input.required<T[]>();
  /** Shows a loading row instead of the data */
  loading = input(false);
  /** Empty state message */
  emptyMessage = input('No data available');
  /** Describes the table to screen readers; not visible */
  caption = input('');
  /** Texts to translate; the ones left out keep the English default */
  labels = input<Partial<DataTableLabels<T>>>({});

  // --- Filter ---
  /** Enable filtering */
  filterable = input(false);
  /** Filter placeholder text */
  filterPlaceholder = input('Search...');
  /** Current filter text */
  filterText = signal('');

  // --- Sorting ---
  /** Current sort state */
  sortState = model<SortState>({ column: '', direction: 'none' });
  /** Emitted on sort change */
  sortChange = output<SortState>();

  // --- Pagination ---
  /** Enable pagination */
  paginated = input(true);
  /** Rows per page */
  pageSize = input(10);
  /**
   * Current page index (0-based). Past the end, the last page is shown. Set it
   * to 0 when you filter `data` outside the table.
   */
  pageIndex = model(0);
  /** Same signal as `pageIndex`. */
  readonly currentPage = this.pageIndex;
  /** Emitted when a page button is used */
  pageChange = output<PageEvent>();

  // --- Selection ---
  /** Adds the checkbox column */
  selectable = input(false);
  /**
   * Row identity, for `selected` and for reusing DOM rows. Without it the row
   * object itself is the key, so replacing the object drops its selection.
   */
  trackBy = input<(row: T) => K>();
  /** Selected keys, across all pages */
  selected = model<ReadonlySet<K>>(new Set<K>());

  // --- Customisation ---
  /** Emitted when a row is clicked (mouse only; offer `rowActions` for the keyboard) */
  rowClick = output<T>();
  /** Extra class for each row */
  rowClass = input<(row: T) => string>();
  /** Replaces the content of every cell; `text` in the context is the default content */
  cellTemplate = input<TemplateRef<DataTableCellContext<T>>>();
  /** Adds a last column with this template */
  rowActions = input<TemplateRef<{ $implicit: T }>>();

  protected readonly text = computed<DataTableLabels<T>>(() => ({ ...DEFAULT_LABELS, ...this.labels() }));
  protected readonly sortableColumns = computed(() => this.columns().filter((col) => col.sortable));
  protected readonly columnCount = computed(
    () => this.columns().length + (this.selectable() ? 1 : 0) + (this.rowActions() ? 1 : 0),
  );

  /** Filtered data */
  filteredData = computed(() => {
    const text = this.filterText().toLowerCase().trim();
    const rows = this.data();
    if (!text) return rows;
    return rows.filter(row =>
      this.columns().some(col => {
        const val = row[col.key];
        return val != null && String(val).toLowerCase().includes(text);
      })
    );
  });

  /** Sorted data */
  sortedData = computed(() => {
    const { column, direction } = this.sortState();
    const rows = [...this.filteredData()];
    if (!column || direction === 'none') return rows;

    return rows.sort((a, b) => {
      const valA = a[column];
      const valB = b[column];
      if (valA == null && valB == null) return 0;
      if (valA == null) return 1;
      if (valB == null) return -1;

      let cmp: number;
      if (typeof valA === 'number' && typeof valB === 'number') {
        cmp = valA - valB;
      } else {
        cmp = String(valA).localeCompare(String(valB));
      }
      return direction === 'desc' ? -cmp : cmp;
    });
  });

  /** Total pages */
  totalPages = computed(() =>
    Math.max(1, Math.ceil(this.sortedData().length / this.pageSize()))
  );

  /** Page on screen: `pageIndex` kept inside the range when `data` shrinks. */
  protected readonly visiblePage = computed(() =>
    Math.max(0, Math.min(this.pageIndex(), this.totalPages() - 1)),
  );

  /** Paginated data slice */
  paginatedData = computed(() => {
    if (!this.paginated()) return this.sortedData();
    const start = this.visiblePage() * this.pageSize();
    return this.sortedData().slice(start, start + this.pageSize());
  });

  /** Pagination info text */
  paginationInfo = computed(() => {
    const total = this.sortedData().length;
    if (!total) return this.text().range(0, 0, 0);
    const start = this.visiblePage() * this.pageSize() + 1;
    return this.text().range(start, Math.min(start + this.pageSize() - 1, total), total);
  });

  protected readonly hasVisibleRows = computed(() => !this.loading() && this.paginatedData().length > 0);

  /** Every row on this page is selected */
  allSelectedOnPage = computed(() => this.hasVisibleRows() && this.paginatedData().every((row) => this.isSelected(row)));

  /** Some rows on this page are selected, but not all */
  someSelectedOnPage = computed(
    () => this.hasVisibleRows() && !this.allSelectedOnPage() && this.paginatedData().some((row) => this.isSelected(row)),
  );

  /** Handle filter input */
  onFilterInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.filterText.set(value);
    this.pageIndex.set(0);
  }

  /** Clear filter */
  clearFilter(): void {
    this.filterText.set('');
    this.pageIndex.set(0);
  }

  /** Toggle sort on a column */
  toggleSort(key: string): void {
    const current = this.sortState();
    let direction: SortDirection;
    if (current.column === key) {
      direction = current.direction === 'asc' ? 'desc' : current.direction === 'desc' ? 'none' : 'asc';
    } else {
      direction = 'asc';
    }
    this.sortBy({ column: key, direction });
  }

  private sortBy(state: SortState): void {
    this.sortState.set(state);
    this.sortChange.emit(state);
    this.pageIndex.set(0);
  }

  protected onCardSortChange(event: Event): void {
    event.stopPropagation();
    const [, direction, column] = /^(asc|desc):(.*)$/s.exec((event.target as HTMLSelectElement).value) ?? [];
    this.sortBy(direction ? { column, direction: direction as SortDirection } : { column: '', direction: 'none' });
  }

  /** Get sort icon for a column */
  getSortIcon(key: string): string {
    const { column, direction } = this.sortState();
    if (column !== key || direction === 'none') return 'unfold_more';
    return direction === 'asc' ? 'arrow_upward' : 'arrow_downward';
  }

  protected ariaSort(col: DataTableColumn<T>): 'ascending' | 'descending' | 'none' | null {
    if (!col.sortable) return null;
    const { column, direction } = this.sortState();
    if (column !== col.key || direction === 'none') return 'none';
    return direction === 'asc' ? 'ascending' : 'descending';
  }

  /** Get formatted cell value */
  getCellValue(row: T, col: DataTableColumn<T>): string {
    const val = row[col.key];
    if (col.format) return col.format(val, row);
    return val != null ? String(val) : '';
  }

  /** Navigate to page */
  goToPage(page: number): void {
    const clamped = Math.max(0, Math.min(page, this.totalPages() - 1));
    this.pageIndex.set(clamped);
    this.pageChange.emit({
      pageIndex: clamped,
      pageSize: this.pageSize(),
      length: this.sortedData().length,
    });
  }

  /** Without `trackBy`, rows are reused by position, as they have no stable key. */
  protected rowTrack(index: number, row: T): unknown {
    return this.trackBy()?.(row) ?? index;
  }

  private rowKey(row: T): K {
    const trackBy = this.trackBy();
    return trackBy ? trackBy(row) : (row as unknown as K);
  }

  /** Whether the row is selected */
  isSelected(row: T): boolean {
    return this.selected().has(this.rowKey(row));
  }

  /** Select or unselect one row */
  toggleRow(row: T, selected: boolean): void {
    this.updateSelection([row], selected);
  }

  /** Select or unselect every row on this page; other pages keep their selection */
  toggleAllOnPage(selected: boolean): void {
    this.updateSelection(this.paginatedData(), selected);
  }

  private updateSelection(rows: T[], selected: boolean): void {
    const next = new Set(this.selected());
    for (const row of rows) {
      if (selected) next.add(this.rowKey(row));
      else next.delete(this.rowKey(row));
    }
    this.selected.set(next);
  }

  protected onRowSelectChange(event: Event, row: T): void {
    this.toggleRow(row, this.readCheckbox(event, () => this.isSelected(row)));
  }

  protected onSelectAllChange(event: Event): void {
    this.toggleAllOnPage(this.readCheckbox(event, () => this.allSelectedOnPage()));
  }

  private readCheckbox(event: Event, isChecked: () => boolean): boolean {
    // The native event would otherwise reach the host's listeners.
    event.stopPropagation();
    const checkbox = event.target as HTMLInputElement;
    // The checkbox already flipped itself. If the page refuses the selection
    // (e.g. a limit), the binding doesn't change and wouldn't flip it back.
    afterNextRender(() => (checkbox.checked = isChecked()), { injector: this.injector });
    return checkbox.checked;
  }
}
