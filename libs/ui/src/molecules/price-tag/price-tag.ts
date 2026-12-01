import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Size, UiLocale } from '../../core';

/** Formatted amount with currency, localised to the current language (Arabic digits in AR). */
@Component({
  selector: 'hs-price-tag',
  template: `
    @if (label()) {
      <span class="label">{{ label() }}</span>
    }
    <strong class="amount">{{ formatted() }} <span class="currency">{{ currency() }}</span></strong>
  `,
  styleUrl: './price-tag.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-size]': 'size()' },
})
export class HsPriceTag {
  private readonly locale = inject(UiLocale);

  readonly amount = input.required<number>();
  readonly currency = input('EGP');
  readonly label = input('');
  readonly size = input<Size>('md');
  readonly fractionDigits = input(0);

  private readonly formatter = computed(
    () =>
      new Intl.NumberFormat(this.locale.intl(), {
        minimumFractionDigits: this.fractionDigits(),
        maximumFractionDigits: this.fractionDigits(),
      }),
  );
  protected readonly formatted = computed(() => this.formatter().format(this.amount()));
}
