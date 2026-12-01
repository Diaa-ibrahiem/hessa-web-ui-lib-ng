import { ChangeDetectionStrategy, Component, booleanAttribute, input, model } from '@angular/core';
import { ValueControl, provideValueAccessor } from '../../core';

@Component({
  selector: 'hs-checkbox',
  template: `
    <label>
      <input
        #box
        type="checkbox"
        [checked]="value()"
        [indeterminate]="indeterminate()"
        [disabled]="isDisabled()"
        (change)="commit(box.checked)"
        (blur)="onTouched()"
      />
      <span class="box" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path [attr.d]="indeterminate() ? 'M6 12h12' : 'M20 6 9 17l-5-5'" /></svg>
      </span>
      <span class="text"><ng-content /></span>
    </label>
  `,
  styleUrl: './checkbox.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => HsCheckbox)],
})
export class HsCheckbox extends ValueControl<boolean> {
  readonly value = model(false);
  readonly indeterminate = input(false, { transform: booleanAttribute });
  protected readonly emptyValue = false;
}
