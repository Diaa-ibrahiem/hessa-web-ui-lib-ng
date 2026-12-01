import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CalendarValue } from '../calendar/date-utils';
import { HsDatepicker } from './datepicker';

@Component({
  imports: [HsDatepicker, ReactiveFormsModule],
  template: `
    <hs-datepicker
      [formControl]="date"
      [mode]="mode()"
      startAt="2026-12-10"
      [format]="{ day: 'numeric', month: 'short', year: 'numeric' }"
      clearable
    />
  `,
})
class Host {
  date = new FormControl<CalendarValue>(null, Validators.required);
  mode = signal<'single' | 'range'>('single');
}

describe('HsDatepicker', () => {
  const setup = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const trigger = () => el.querySelector<HTMLButtonElement>('.trigger')!;
    const panel = () => el.querySelector('[role="dialog"]');
    const cell = (day: number) =>
      Array.from(el.querySelectorAll<HTMLElement>('td[aria-label]')).find((td) =>
        td.getAttribute('aria-label')!.includes(` ${day},`),
      )!;
    const click = async (target: HTMLElement) => {
      target.click();
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, el, trigger, panel, cell, click };
  };

  it('shows the placeholder, then a calendar focused on the start day', async () => {
    const { trigger, panel, click } = await setup();
    expect(trigger().textContent).toContain('Select a date');
    expect(panel()).toBeNull();
    await click(trigger());
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(panel()).not.toBeNull();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Thursday, December 10, 2026');
  });

  it('writes the picked day to the form, closes and shows it', async () => {
    const { host, trigger, panel, cell, click } = await setup();
    await click(trigger());
    await click(cell(15));
    expect(host.date.value).toEqual(new Date(2026, 11, 15));
    expect(panel()).toBeNull();
    expect(trigger().textContent).toContain('Dec 15, 2026');
    expect(document.activeElement).toBe(trigger());
  });

  it('closes on Escape without changing the value', async () => {
    const { fixture, host, trigger, panel, click } = await setup();
    await click(trigger());
    panel()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(panel()).toBeNull();
    expect(host.date.value).toBeNull();
    expect(host.date.touched).toBe(true);
  });

  it('keeps a range open until both ends are picked', async () => {
    const { fixture, host, panel, trigger, cell, click } = await setup();
    host.mode.set('range');
    await fixture.whenStable();
    await click(trigger());
    await click(cell(14));
    expect(panel()).not.toBeNull();
    expect(host.date.value).toBeNull();
    await click(cell(18));
    expect(host.date.value).toEqual({ start: new Date(2026, 11, 14), end: new Date(2026, 11, 18) });
    expect(panel()).toBeNull();
  });

  it('clears the value and flags the required control', async () => {
    const { fixture, host, el, trigger } = await setup();
    host.date.setValue(new Date(2026, 11, 1));
    await fixture.whenStable();
    el.querySelector<HTMLButtonElement>('.clear')!.click();
    await fixture.whenStable();
    expect(host.date.value).toBeNull();
    expect(trigger().getAttribute('aria-invalid')).toBe('true');
  });
});
