import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { HsOtpInput } from './otp-input';

@Component({
  imports: [HsOtpInput, ReactiveFormsModule],
  template: `<hs-otp-input [formControl]="code" [length]="4" (completed)="done = $event" />`,
})
class Host {
  code = new FormControl('');
  done = '';
}

describe('HsOtpInput', () => {
  const setup = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const boxes = () =>
      Array.from(fixture.nativeElement.querySelectorAll('input')) as HTMLInputElement[];
    const type = async (index: number, value: string) => {
      boxes()[index].value = value;
      boxes()[index].dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    return { fixture, host: fixture.componentInstance, boxes, type };
  };

  it('renders one box per digit and shows a value written by the form', async () => {
    const { fixture, host, boxes } = await setup();
    host.code.setValue('12');
    await fixture.whenStable();
    expect(boxes().map((b) => b.value)).toEqual(['1', '2', '', '']);
  });

  it('accepts digits only, updates the form and moves focus forward', async () => {
    const { host, boxes, type } = await setup();
    await type(0, '7');
    await type(1, 'x');
    expect(host.code.value).toBe('7');
    expect(boxes()[1].value).toBe('');
    expect(document.activeElement).toBe(boxes()[1]);
  });

  it('fills from a paste and emits completed once every box has a digit', async () => {
    const { fixture, host, boxes } = await setup();
    const paste = new Event('paste', { cancelable: true }) as ClipboardEvent;
    Object.defineProperty(paste, 'clipboardData', { value: { getData: () => '98-76' } });
    boxes()[0].dispatchEvent(paste);
    await fixture.whenStable();

    expect(host.code.value).toBe('9876');
    expect(host.done).toBe('9876');
  });

  it('backspace on an empty box clears the previous one', async () => {
    const { fixture, host, boxes, type } = await setup();
    await type(0, '1');
    await type(1, '2');
    boxes()[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', cancelable: true }));
    await fixture.whenStable();

    expect(host.code.value).toBe('1');
    expect(document.activeElement).toBe(boxes()[1]);
  });
});
