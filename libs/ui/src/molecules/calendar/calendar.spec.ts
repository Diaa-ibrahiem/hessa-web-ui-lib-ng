import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { HsCalendar } from './calendar';
import { CalendarValue, DateRange, addMonths, toDate } from './date-utils';

@Component({
  imports: [HsCalendar, ReactiveFormsModule],
  template: `
    <hs-calendar
      [formControl]="date"
      [mode]="mode()"
      [weekStart]="0"
      startAt="2026-12-10"
      min="2026-12-03"
      max="2027-01-20"
      [dateFilter]="noFridays"
    />
  `,
})
class Host {
  date = new FormControl<CalendarValue>(null);
  mode = signal<'single' | 'range'>('single');
  noFridays = (date: Date) => date.getDay() !== 5;
}

describe('HsCalendar', () => {
  const setup = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const cell = (day: number) =>
      Array.from(el.querySelectorAll<HTMLElement>('td[aria-label]')).find((td) =>
        td.getAttribute('aria-label')!.includes(` ${day},`),
      )!;
    const active = () => el.querySelector<HTMLElement>('.grid [tabindex="0"]')!;
    const press = async (key: string, init: KeyboardEventInit = {}) => {
      active().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));
      await fixture.whenStable();
    };
    const click = async (target: HTMLElement) => {
      target.click();
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, el, cell, active, press, click };
  };

  it('shows the startAt month with the week starting on the given day', async () => {
    const { el, active } = await setup();
    expect(el.querySelector('.period')!.textContent).toContain('December 2026');
    expect(el.querySelector('th')!.getAttribute('abbr')).toBe('Sunday');
    expect(active().getAttribute('aria-label')).toBe('Thursday, December 10, 2026');
  });

  it('writes the clicked day to the form and marks it selected', async () => {
    const { host, cell, click } = await setup();
    await click(cell(15));
    expect(host.date.value).toEqual(new Date(2026, 11, 15));
    expect(cell(15).getAttribute('aria-selected')).toBe('true');
    expect(host.date.touched).toBe(true);
  });

  it('ignores days before min and days rejected by the filter', async () => {
    const { host, cell, click } = await setup();
    expect(cell(2).getAttribute('aria-disabled')).toBe('true');
    expect(cell(11).getAttribute('aria-disabled')).toBe('true'); // a Friday
    await click(cell(2));
    await click(cell(11));
    expect(host.date.value).toBeNull();
  });

  it('moves focus with the keyboard and selects with Enter', async () => {
    const { host, active, press } = await setup();
    await press('ArrowRight');
    expect(active().getAttribute('aria-label')).toBe('Friday, December 11, 2026');
    await press('ArrowDown');
    await press('Home');
    expect(active().getAttribute('aria-label')).toBe('Sunday, December 13, 2026');
    await press('Enter');
    expect(host.date.value).toEqual(new Date(2026, 11, 13));
  });

  it('pages months but stays within min and max', async () => {
    const { el, active, press } = await setup();
    await press('PageDown');
    expect(el.querySelector('.period')!.textContent).toContain('January 2027');
    await press('PageDown');
    expect(active().getAttribute('aria-label')).toBe('Wednesday, January 20, 2027');
    const next = el.querySelectorAll<HTMLButtonElement>('.nav')[1];
    expect(next.disabled).toBe(true);
  });

  it('drills down from the year view to a month', async () => {
    const { el, click } = await setup();
    await click(el.querySelector<HTMLElement>('.period')!);
    const cells = () => Array.from(el.querySelectorAll<HTMLElement>('td'));
    expect(cells().find((td) => td.textContent!.trim() === '2025')!.getAttribute('aria-disabled')).toBe('true');
    await click(cells().find((td) => td.textContent!.trim() === '2027')!);
    await click(cells().find((td) => td.textContent!.trim() === 'Jan')!);
    expect(el.querySelector('.period')!.textContent).toContain('January 2027');
  });

  it('picks a range in two clicks and restarts on the third', async () => {
    const { fixture, host, cell, click } = await setup();
    host.mode.set('range');
    await fixture.whenStable();
    await click(cell(14));
    expect(host.date.value).toEqual({ start: new Date(2026, 11, 14), end: null });
    await click(cell(17));
    const range = host.date.value as DateRange;
    expect(range.end).toEqual(new Date(2026, 11, 17));
    expect(cell(15).getAttribute('aria-selected')).toBe('true');
    await click(cell(9));
    expect(host.date.value).toEqual({ start: new Date(2026, 11, 9), end: null });
  });
});

describe('date utils', () => {
  it('parses YYYY-MM-DD as a local date', () => {
    expect(toDate('2026-03-05')).toEqual(new Date(2026, 2, 5));
    expect(toDate('nope')).toBeNull();
  });

  it('clamps the day when adding months', () => {
    expect(addMonths(new Date(2026, 0, 31), 1)).toEqual(new Date(2026, 1, 28));
  });
});
