import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { HsCheckbox } from './checkbox';

@Component({
  imports: [HsCheckbox, ReactiveFormsModule],
  template: `<hs-checkbox [formControl]="agree">I agree</hs-checkbox>`,
})
class Host {
  agree = new FormControl<boolean | null>(false);
}

describe('HsCheckbox (form integration via ValueControl)', () => {
  it('syncs value both ways and follows the form disabled state', async () => {
    const fixture = TestBed.createComponent(Host);
    const { agree } = fixture.componentInstance;
    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');

    input.click();
    await fixture.whenStable();
    expect(agree.value).toBe(true);

    agree.reset();
    await fixture.whenStable();
    expect(input.checked).toBe(false);

    agree.disable();
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });
});
