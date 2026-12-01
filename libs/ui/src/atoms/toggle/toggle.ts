import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { ValueControl, provideValueAccessor } from '../../core';

/** On/off switch backed by a native checkbox with role="switch". */
@Component({
  selector: 'hs-toggle',
  template: `
    <label [class.is-reversed]="labelPosition() === 'before'">
      <input
        #box
        type="checkbox"
        role="switch"
        [checked]="value()"
        [disabled]="isDisabled()"
        (change)="commit(box.checked)"
        (blur)="onTouched()"
      />
      <span class="track" aria-hidden="true"></span>
      <span class="text"><ng-content /></span>
    </label>
  `,
  styleUrl: './toggle.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => HsToggle)],
})
export class HsToggle extends ValueControl<boolean> {
  readonly value = model(false);
  /** `before` puts the text first and pushes the switch to the end (settings rows). */
  readonly labelPosition = input<'before' | 'after'>('after');
  protected readonly emptyValue = false;
}
