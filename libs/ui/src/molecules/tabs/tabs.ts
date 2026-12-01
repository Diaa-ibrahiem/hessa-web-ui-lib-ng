import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  model,
  viewChildren,
} from '@angular/core';
import { UiLocale, uid } from '../../core';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  disabled?: boolean;
}

/**
 * Tab list with roving focus and RTL-aware arrow keys. Render the panel yourself:
 *
 * <hs-tabs [items]="tabs" [(active)]="tab" />
 * @switch (tab()) { @case ('upcoming') { ... } }
 */
@Component({
  selector: 'hs-tabs',
  template: `
    @for (tab of items(); track tab.id) {
      <button
        #tabButton
        type="button"
        role="tab"
        [id]="idPrefix + tab.id"
        [attr.aria-selected]="tab.id === current()"
        [attr.aria-controls]="panelPrefix() ? panelPrefix() + tab.id : null"
        [tabindex]="tab.id === current() ? 0 : -1"
        [disabled]="tab.disabled"
        (click)="active.set(tab.id)"
        (keydown)="onKeydown($event)"
      >
        {{ tab.label }}
        @if (tab.count != null) {
          <span class="count">{{ tab.count }}</span>
        }
      </button>
    }
  `,
  styleUrl: './tabs.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'tablist',
    '[attr.data-variant]': 'variant()',
  },
})
export class HsTabs {
  private readonly locale = inject(UiLocale);
  protected readonly idPrefix = uid('hs-tab') + '-';
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');

  readonly items = input.required<TabItem[]>();
  readonly active = model<string>();
  readonly variant = input<'line' | 'pill'>('line');
  /** If your panels use ids like `panel-<tabId>`, pass `panel-` to link them. */
  readonly panelPrefix = input('');

  /** Falls back to the first enabled tab when nothing is selected yet. */
  protected readonly current = computed(
    () => this.active() ?? this.items().find((tab) => !tab.disabled)?.id,
  );

  protected onKeydown(event: KeyboardEvent): void {
    const forward = this.locale.isRtl() ? 'ArrowLeft' : 'ArrowRight';
    const back = this.locale.isRtl() ? 'ArrowRight' : 'ArrowLeft';
    const step = event.key === forward ? 1 : event.key === back ? -1 : 0;
    if (!step) return;

    event.preventDefault();
    const enabled = this.items().filter((tab) => !tab.disabled);
    const index = enabled.findIndex((tab) => tab.id === this.current());
    const next = enabled[(index + step + enabled.length) % enabled.length];
    this.active.set(next.id);
    this.buttons()[this.items().indexOf(next)]?.nativeElement.focus();
  }
}
