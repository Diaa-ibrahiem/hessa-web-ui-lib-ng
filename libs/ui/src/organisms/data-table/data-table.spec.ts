import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HsCell, HsDataTable, TableColumn, TableSort } from './data-table';

interface Row {
  id: number;
  name: string;
  wallet: number;
}

@Component({
  imports: [HsDataTable, HsCell],
  template: `
    <hs-data-table [columns]="columns" [rows]="rows()" [(sort)]="sort">
      <ng-template hsCell="name" let-row><b>{{ row.name }}</b></ng-template>
    </hs-data-table>
  `,
})
class Host {
  columns: TableColumn<Row>[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'wallet', label: 'Wallet', sortable: true, format: (r) => `${r.wallet} EGP` },
  ];
  rows = signal<Row[]>([
    { id: 1, name: 'Mona', wallet: 2400 },
    { id: 2, name: 'Ahmed', wallet: 85 },
    { id: 3, name: 'Omar', wallet: 1250 },
  ]);
  sort = signal<TableSort | null>(null);
}

describe('HsDataTable', () => {
  const setup = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const column = (i: number) =>
      Array.from(el.querySelectorAll('tbody tr')).map((tr) => (tr as HTMLTableRowElement).cells[i].textContent!.trim());
    const header = (i: number) => el.querySelectorAll('th')[i];
    return { fixture, host: fixture.componentInstance, el, column, header };
  };

  it('renders formatted cells and custom cell templates', async () => {
    const { el, column } = await setup();
    expect(column(1)).toEqual(['2400 EGP', '85 EGP', '1250 EGP']);
    expect(el.querySelector('tbody b')?.textContent).toBe('Mona');
  });

  it('cycles sorting asc → desc → off on the raw value', async () => {
    const { fixture, host, column, header } = await setup();
    const click = async () => {
      header(1).querySelector('button')!.click();
      await fixture.whenStable();
    };

    await click();
    expect(column(1)).toEqual(['85 EGP', '1250 EGP', '2400 EGP']);
    expect(header(1).getAttribute('aria-sort')).toBe('ascending');

    await click();
    expect(column(1)).toEqual(['2400 EGP', '1250 EGP', '85 EGP']);
    expect(host.sort()).toEqual({ key: 'wallet', direction: 'desc' });

    await click();
    expect(column(1)).toEqual(['2400 EGP', '85 EGP', '1250 EGP']);
    expect(host.sort()).toBeNull();
  });

  it('shows the empty message when there are no rows', async () => {
    const { fixture, host, el } = await setup();
    host.rows.set([]);
    await fixture.whenStable();
    expect(el.querySelector('.empty')?.textContent?.trim()).toBe('Nothing to show yet.');
  });
});
