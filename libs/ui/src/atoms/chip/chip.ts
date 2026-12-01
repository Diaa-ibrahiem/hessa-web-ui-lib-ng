import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';

/**
 * Selectable pill on a native button (filters, subjects, days).
 * The parent owns selection: [selected]="subject() === s" (click)="subject.set(s)"
 */
@Component({
  selector: 'button[hs-chip]',
  template: `<ng-content />`,
  styleUrl: './chip.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    '[attr.aria-pressed]': 'selected()',
  },
})
export class HsChip {
  readonly selected = input(false, { transform: booleanAttribute });
}
