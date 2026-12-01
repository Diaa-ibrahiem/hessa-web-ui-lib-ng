import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, numberAttribute } from '@angular/core';

export type TypographyTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span';
export type TypographyVariant =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'body-lg'
  | 'body'
  | 'body-sm'
  | 'small'
  | 'caption'
  | 'overline';
export type TypographyWeight = 'regular' | 'medium' | 'semibold' | 'bold';
export type TypographyTone =
  | 'default'
  | 'muted'
  | 'faint'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'inherit';

const HEADINGS = new Set<string>(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);

/**
 * Renders text in the right semantic element with a style from the type scale.
 * The tag (`as`) and the look (`variant`) are independent, so an h2 can look like an h4.
 *
 * <hs-typography as="h1">Find the right teacher</hs-typography>
 * <hs-typography as="h2" variant="h4" tone="muted">Upcoming</hs-typography>
 * <hs-typography>Body paragraph</hs-typography>
 * <hs-typography as="span" variant="caption" [lines]="1">Truncated caption</hs-typography>
 *
 * Defaults: `as="p"`; the variant follows the tag (h1–h6 → same, p → body, span → inherits
 * the surrounding font), and a variant without an explicit tag picks a matching one.
 */
@Component({
  selector: 'hs-typography',
  imports: [NgTemplateOutlet],
  template: `
    <ng-template #content><ng-content /></ng-template>
    @switch (tag()) {
      @case ('h1') {
        <h1 class="text" [attr.id]="textId() || null"><ng-container [ngTemplateOutlet]="content" /></h1>
      }
      @case ('h2') {
        <h2 class="text" [attr.id]="textId() || null"><ng-container [ngTemplateOutlet]="content" /></h2>
      }
      @case ('h3') {
        <h3 class="text" [attr.id]="textId() || null"><ng-container [ngTemplateOutlet]="content" /></h3>
      }
      @case ('h4') {
        <h4 class="text" [attr.id]="textId() || null"><ng-container [ngTemplateOutlet]="content" /></h4>
      }
      @case ('h5') {
        <h5 class="text" [attr.id]="textId() || null"><ng-container [ngTemplateOutlet]="content" /></h5>
      }
      @case ('h6') {
        <h6 class="text" [attr.id]="textId() || null"><ng-container [ngTemplateOutlet]="content" /></h6>
      }
      @case ('span') {
        <span class="text" [attr.id]="textId() || null"><ng-container [ngTemplateOutlet]="content" /></span>
      }
      @default {
        <p class="text" [attr.id]="textId() || null"><ng-container [ngTemplateOutlet]="content" /></p>
      }
    }
  `,
  styleUrl: './typography.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-variant]': 'resolvedVariant()',
    '[attr.data-weight]': 'weight()',
    '[attr.data-tone]': 'tone()',
    '[attr.data-align]': 'align()',
    '[attr.data-clamp]': 'clamp()',
    '[style.--hs-lines]': 'lines() > 1 ? lines() : null',
  },
})
export class HsTypography {
  /** The rendered element. Defaults to a tag that matches `variant`, else `p`. */
  readonly as = input<TypographyTag>();
  /** Visual style from the type scale. Defaults to one that matches `as`. */
  readonly variant = input<TypographyVariant>();
  /** Overrides the variant's weight. */
  readonly weight = input<TypographyWeight>();
  readonly tone = input<TypographyTone>('default');
  readonly align = input<'start' | 'center' | 'end'>();
  /** Clamp to N lines with an ellipsis; 0 = no clamp. */
  readonly lines = input(0, { transform: numberAttribute });
  /** id for the inner element, e.g. to reference it from `aria-labelledby`. */
  readonly textId = input('');

  protected readonly tag = computed<TypographyTag>(() => {
    const as = this.as();
    if (as) return as;
    const variant = this.variant();
    if (variant && HEADINGS.has(variant)) return variant as TypographyTag;
    return variant === 'small' || variant === 'caption' || variant === 'overline' ? 'span' : 'p';
  });

  protected readonly resolvedVariant = computed<TypographyVariant | null>(() => {
    const variant = this.variant();
    if (variant) return variant;
    const tag = this.tag();
    if (HEADINGS.has(tag)) return tag as TypographyVariant;
    return tag === 'p' ? 'body' : null;
  });

  protected readonly clamp = computed(() => {
    const lines = this.lines();
    return lines === 1 ? 'single' : lines > 1 ? 'multi' : null;
  });
}
