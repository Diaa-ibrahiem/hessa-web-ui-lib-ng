import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';
import { Tone } from '../../core';

@Component({
  selector: 'hs-progress',
  template: `
    <span class="track"><span class="bar" [style.width.%]="percent()"></span></span>
    @if (showValue()) {
      <span class="value">{{ percent() }}%</span>
    }
  `,
  styleUrl: './progress.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'progressbar',
    'aria-valuemin': '0',
    '[attr.aria-valuemax]': 'max()',
    '[attr.aria-valuenow]': 'value()',
    '[attr.aria-label]': 'label() || null',
    '[attr.data-tone]': 'tone()',
  },
})
export class HsProgress {
  readonly value = input(0);
  readonly max = input(100);
  readonly label = input('');
  readonly tone = input<Tone | 'accent'>('brand');
  readonly showValue = input(false, { transform: booleanAttribute });

  protected readonly percent = computed(() => {
    const ratio = this.max() > 0 ? this.value() / this.max() : 0;
    return Math.round(Math.min(Math.max(ratio, 0), 1) * 100);
  });
}
