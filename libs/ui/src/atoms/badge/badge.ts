import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';
import { Tone } from '../../core';

/** Small status pill: <hs-badge tone="success">Active</hs-badge> */
@Component({
  selector: 'hs-badge',
  template: `
    @if (dot()) {
      <span class="dot" aria-hidden="true"></span>
    }
    <ng-content />
  `,
  styleUrl: './badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-tone]': 'tone()' },
})
export class HsBadge {
  readonly tone = input<Tone>('neutral');
  /** Leading dot, e.g. for "Live". */
  readonly dot = input(false, { transform: booleanAttribute });
}
