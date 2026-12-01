import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  TemplateRef,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  model,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { HsIcon } from '../../atoms/icon';

export interface TableColumn<T> {
  key: string;
  label: string;
  sortable?: boolean;
  align?: 'start' | 'center' | 'end';
  width?: string;
  /** Plain-text cell. For rich cells use an <ng-template hsCell="key">. */
  format?: (row: T) => string;
}

export interface TableSort {
  key: string;
  direction: 'asc' | 'desc';
}

export interface CellContext<T> {
  $implicit: T;
  index: number;
}

/** Custom cell: <ng-template hsCell="status" let-row>…</ng-template> */
@Directive({ selector: 'ng-template[hsCell]' })
export class HsCell<T> {
  readonly key = input.required<string>({ alias: 'hsCell' });
  readonly template = inject<TemplateRef<CellContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(_dir: HsCell<T>, ctx: unknown): ctx is CellContext<T> {
    return true;
  }
}

const read = (row: object, key: string): unknown => (row as Record<string, unknown>)[key];

const compare = (a: unknown, b: unknown): number =>
  typeof a === 'number' && typeof b === 'number'
    ? a - b
    : String(a ?? '').localeCompare(String(b ?? ''), undefined, { numeric: true });

@Component({
  selector: 'hs-data-table',
  imports: [NgTemplateOutlet, HsIcon],
  templateUrl: './data-table.html',
  styleUrl: './data-table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HsDataTable<T extends object> {
  readonly columns = input.required<TableColumn<T>[]>();
  readonly rows = input.required<T[]>();
  /** Row field used to keep DOM rows stable across updates. */
  readonly rowKey = input('id');
  readonly caption = input('');
  readonly emptyText = input('Nothing to show yet.');
  readonly sort = model<TableSort | null>(null);
  /** Leave sorting to the server: only `sortChange` fires, rows stay in order. */
  readonly externalSort = input(false, { transform: booleanAttribute });

  private readonly cellTemplates = contentChildren(HsCell);
  protected readonly templates = computed(
    () => new Map(this.cellTemplates().map((cell) => [cell.key(), cell.template])),
  );

  private readonly sorted = computed(() => {
    const sort = this.sort();
    const rows = this.rows();
    if (!sort || this.externalSort()) return rows;

    const factor = sort.direction === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => compare(read(a, sort.key), read(b, sort.key)) * factor);
  });

  /** Pre-computed cell text so the template does no work per change detection. */
  protected readonly body = computed(() => {
    const columns = this.columns();
    const key = this.rowKey();
    return this.sorted().map((row, index) => ({
      row,
      id: read(row, key) ?? index,
      cells: columns.map((col) => (col.format ? col.format(row) : String(read(row, col.key) ?? ''))),
    }));
  });

  protected readonly sortIcons = { none: 'sort', ascending: 'arrow-up', descending: 'arrow-down' };

  protected ariaSort(col: TableColumn<T>): 'none' | 'ascending' | 'descending' | null {
    if (!col.sortable) return null;
    const sort = this.sort();
    if (sort?.key !== col.key) return 'none';
    return sort.direction === 'asc' ? 'ascending' : 'descending';
  }

  /** asc → desc → off */
  protected toggleSort(key: string): void {
    const sort = this.sort();
    if (sort?.key !== key) this.sort.set({ key, direction: 'asc' });
    else if (sort.direction === 'asc') this.sort.set({ key, direction: 'desc' });
    else this.sort.set(null);
  }
}
