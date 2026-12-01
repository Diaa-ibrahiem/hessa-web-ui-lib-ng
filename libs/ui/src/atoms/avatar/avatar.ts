import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
  linkedSignal,
} from '@angular/core';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

const TITLES = /^(mr|mrs|ms|dr|eng|prof)\.?$/i;

/** "Mr. Tarek Abdelaziz" → "TA". Titles are skipped, single names give one letter. */
export const initialsOf = (name: string): string => {
  const words = name.trim().split(/\s+/).filter((word) => word && !TITLES.test(word));
  const first = words[0]?.[0] ?? '';
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
};

@Component({
  selector: 'hs-avatar',
  template: `
    @if (src() && !failed()) {
      <img [src]="src()" [alt]="name()" loading="lazy" decoding="async" (error)="failed.set(true)" />
    } @else {
      <span aria-hidden="true">{{ initials() }}</span>
    }
  `,
  styleUrl: './avatar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'img',
    '[attr.aria-label]': 'name()',
    '[attr.data-size]': 'size()',
    '[class.has-ring]': 'ring()',
  },
})
export class HsAvatar {
  readonly name = input.required<string>();
  readonly src = input<string>();
  readonly size = input<AvatarSize>('md');
  /** Amber ring used on profile photos. */
  readonly ring = input(false, { transform: booleanAttribute });

  protected readonly initials = computed(() => initialsOf(this.name()));
  /** Resets whenever `src` changes, so a new photo gets a fresh try. */
  protected readonly failed = linkedSignal({ source: this.src, computation: () => false });
}
