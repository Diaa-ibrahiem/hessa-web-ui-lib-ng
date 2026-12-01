import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  inject,
  input,
} from '@angular/core';
import { Size } from '../../core';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

/**
 * Applied to a native <button> or <a> so semantics, forms and routing stay native.
 *
 * <button hs-button variant="secondary" [loading]="saving()">Save</button>
 */
@Component({
  selector: 'button[hs-button], a[hs-button]',
  template: `
    @if (loading()) {
      <span class="spinner" aria-hidden="true"></span>
    }
    <ng-content />
  `,
  styleUrl: './button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[class.is-block]': 'block()',
    '[class.is-loading]': 'loading()',
    '[attr.aria-busy]': 'loading() || null',
    '[attr.disabled]': 'isButton && (disabled() || loading()) ? "" : null',
    '[attr.aria-disabled]': '!isButton && disabled() ? true : null',
    '[attr.tabindex]': '!isButton && disabled() ? -1 : null',
  },
})
export class HsButton {
  protected readonly isButton = inject(ElementRef).nativeElement.tagName === 'BUTTON';

  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<Size>('md');
  readonly block = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
}
