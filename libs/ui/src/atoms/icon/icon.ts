import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { BUILT_IN_ICONS, DIRECTIONAL_ICONS, ICON_SETS } from './icons';

@Component({
  selector: 'hs-icon',
  template: `
    <svg
      viewBox="0 0 24 24"
      [attr.width]="size()"
      [attr.height]="size()"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      [class.flip]="directional()"
    >
      <path [attr.d]="path()" />
    </svg>
  `,
  styleUrl: './icon.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() || null',
    '[attr.aria-hidden]': 'label() ? null : true',
  },
})
export class HsIcon {
  private readonly sets = inject(ICON_SETS, { optional: true }) ?? [];

  readonly name = input.required<string>();
  readonly size = input(20);
  /** Accessible name. Leave empty for decorative icons. */
  readonly label = input('');

  protected readonly path = computed(() => {
    const name = this.name();
    return this.sets.find((set) => name in set)?.[name] ?? BUILT_IN_ICONS[name] ?? '';
  });
  protected readonly directional = computed(() => DIRECTIONAL_ICONS.has(this.name()));
}
