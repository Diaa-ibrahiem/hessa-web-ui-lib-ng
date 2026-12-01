import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  computed,
  forwardRef,
  inject,
  input,
  model,
} from '@angular/core';
import { ValueControl, provideValueAccessor, uid } from '../../core';

const RADIO_GROUP = new InjectionToken<HsRadioGroup<unknown>>('RADIO_GROUP');

/** Owns the value; place <hs-radio> children inside. */
@Component({
  selector: 'hs-radio-group',
  template: `<ng-content />`,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--hs-space-10);
    }
    :host([aria-orientation='horizontal']) {
      flex-flow: row wrap;
      gap: var(--hs-space-16);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideValueAccessor(() => HsRadioGroup),
    { provide: RADIO_GROUP, useExisting: forwardRef(() => HsRadioGroup) },
  ],
  host: {
    role: 'radiogroup',
    '[attr.aria-orientation]': 'orientation()',
    '[attr.aria-disabled]': 'isDisabled() || null',
  },
})
export class HsRadioGroup<T> extends ValueControl<T | null> {
  readonly value = model<T | null>(null);
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly name = input(uid('hs-radio'));
  protected readonly emptyValue = null;

  select(value: T): void {
    this.commit(value);
    this.onTouched();
  }
}

@Component({
  selector: 'hs-radio',
  template: `
    <label>
      <input
        type="radio"
        [name]="group.name()"
        [checked]="checked()"
        [disabled]="disabled()"
        (change)="group.select(value())"
      />
      <span class="box" aria-hidden="true"></span>
      <span class="text"><ng-content /></span>
    </label>
  `,
  styleUrl: '../checkbox/checkbox.scss',
  styles: `
    .box {
      border-radius: 50%;
    }
    input:checked + .box {
      background: var(--hs-color-surface);
      box-shadow: inset 0 0 0 4px var(--hs-color-primary);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HsRadio<T> {
  protected readonly group = inject(RADIO_GROUP) as HsRadioGroup<T>;

  readonly value = input.required<T>();
  protected readonly checked = computed(() => this.group.value() === this.value());
  protected readonly disabled = computed(() => this.group.isDisabled());
}
