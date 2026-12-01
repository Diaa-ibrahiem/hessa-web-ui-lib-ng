import { ChangeDetectionStrategy, Component, booleanAttribute, input, model, output } from '@angular/core';
import { HsButton } from '../../atoms/button';
import { HsIcon } from '../../atoms/icon';

/**
 * Search input with an optional submit button. Extra filters (selects) can be projected
 * between the field and the button.
 *
 * <hs-search-bar [(query)]="term" (search)="load($event)" buttonLabel="Search" />
 */
@Component({
  selector: 'hs-search-bar',
  imports: [HsButton, HsIcon],
  template: `
    <form role="search" (submit)="submit($event)">
      <label class="field">
        <span class="hs-visually-hidden">{{ label() }}</span>
        <hs-icon class="icon" name="search" />
        <input
          #field
          class="hs-input"
          type="search"
          enterkeyhint="search"
          [placeholder]="placeholder()"
          [value]="query()"
          (input)="query.set(field.value)"
        />
      </label>
      <ng-content />
      @if (buttonLabel()) {
        <button hs-button type="submit">{{ buttonLabel() }}</button>
      }
    </form>
  `,
  styleUrl: './search-bar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-raised]': 'raised()' },
})
export class HsSearchBar {
  readonly query = model('');
  readonly label = input('Search');
  readonly placeholder = input('Search');
  readonly buttonLabel = input('');
  /** White card with shadow, as on the home hero. */
  readonly raised = input(false, { transform: booleanAttribute });
  readonly search = output<string>();

  protected submit(event: Event): void {
    event.preventDefault();
    this.search.emit(this.query().trim());
  }
}
