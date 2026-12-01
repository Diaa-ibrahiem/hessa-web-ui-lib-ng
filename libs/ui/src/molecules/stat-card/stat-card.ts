import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HsIcon } from '../../atoms/icon';

export type Trend = 'up' | 'down' | 'flat';

/** KPI tile: label, big value and an optional trend note ("+6.2% vs September"). */
@Component({
  selector: 'hs-stat-card',
  imports: [HsIcon],
  template: `
    <span class="label">{{ label() }}</span>
    <strong class="value">{{ value() }}</strong>
    @if (note()) {
      <span class="note" [attr.data-trend]="trend()">
        @if (trend() !== 'flat') {
          <hs-icon [name]="trend() === 'up' ? 'arrow-up' : 'arrow-down'" [size]="14" />
        }
        {{ note() }}
      </span>
    }
  `,
  styleUrl: './stat-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HsStatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly note = input('');
  readonly trend = input<Trend>('flat');
}
