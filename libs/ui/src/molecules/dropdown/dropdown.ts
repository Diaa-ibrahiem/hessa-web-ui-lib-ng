import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgControl } from '@angular/forms';
import { HsIcon } from '../../atoms/icon';
import { FormFieldControl, ValueControl, provideValueAccessor, uid } from '../../core';

export interface DropdownOption<T = string> {
  value: T;
  label: string;
  /** Secondary line under the label. */
  description?: string;
  /** Leading icon name (see <hs-icon>). */
  icon?: string;
  disabled?: boolean;
}

/** `T` for a single dropdown, `T[]` with `multiple`; `null` when nothing is picked (single). */
export type DropdownValue<T> = T | readonly T[] | null;

/** Panel height (list + search) used to decide whether to open upwards. */
const PANEL_SPACE = 320;

/**
 * Select-style dropdown (ARIA combobox + listbox) with keyboard support, type-ahead,
 * optional search, icons and descriptions. Works with `[(value)]`, ngModel and reactive
 * forms, and inside <hs-form-field>.
 *
 * <hs-form-field label="Subject">
 *   <hs-dropdown [options]="subjects" formControlName="subject" placeholder="Pick one" />
 * </hs-form-field>
 *
 * With `multiple` the value is an array, the list stays open while options are toggled,
 * and the trigger shows the picks as tags:
 *
 * <hs-dropdown multiple [options]="subjects" [(value)]="picked" />
 */
@Component({
  selector: 'hs-dropdown',
  imports: [HsIcon],
  templateUrl: './dropdown.html',
  styleUrl: './dropdown.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideValueAccessor(() => HsDropdown),
    { provide: FormFieldControl, useExisting: HsDropdown },
  ],
  host: {
    '[class.is-open]': 'open()',
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
  },
})
export class HsDropdown<T = string>
  extends ValueControl<DropdownValue<T>>
  implements FormFieldControl
{
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  readonly options = input.required<readonly DropdownOption<T>[]>();
  readonly value = model<DropdownValue<T>>(null);
  /** Pick several options; the value becomes an array. */
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Multiple mode: tags shown in the trigger before collapsing into "+N". */
  readonly maxTags = input(2, { transform: numberAttribute });
  readonly selectAllLabel = input('Select all');
  readonly clearLabel = input('Clear');
  /** Whether the list is showing. Two-way bindable. */
  readonly open = model(false);
  readonly placeholder = input('Select');
  /** Adds a filter box at the top of the list. */
  readonly searchable = input(false, { transform: booleanAttribute });
  readonly searchPlaceholder = input('Search');
  readonly emptyText = input('No results');
  /** Accessible name when the dropdown is not inside <hs-form-field>. */
  readonly ariaLabel = input('');
  readonly id = input(uid('hs-dropdown'));
  /** Force the error look without a form control. */
  readonly error = input(false, { transform: booleanAttribute });
  /** How option values are matched against the current value (e.g. by id for objects). */
  readonly compareWith = input<(a: T | null, b: T | null) => boolean>(Object.is);

  /** Set by the surrounding form field. */
  readonly describedBy = signal<string | null>(null);

  protected readonly listId = uid('hs-listbox');
  protected readonly query = signal('');
  protected readonly activeIndex = signal(-1);
  protected readonly dropUp = signal(false);

  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('search');

  private readonly controlInvalid = signal(false);
  readonly invalid = computed(() => this.error() || this.controlInvalid());

  protected get emptyValue(): DropdownValue<T> {
    return this.multiple() ? [] : null;
  }

  /** Picked values as a list, whatever the mode. */
  private readonly values = computed<readonly T[]>(() => {
    const value = this.value();
    return Array.isArray(value) ? value : value == null ? [] : [value as T];
  });

  /** Picked options, in the order they were picked. */
  protected readonly selectedOptions = computed(() => {
    const same = this.compareWith();
    return this.values()
      .map((value) => this.options().find((option) => same(option.value, value)))
      .filter((option): option is DropdownOption<T> => !!option);
  });

  protected readonly selected = computed(() => this.selectedOptions()[0]);
  protected readonly tags = computed(() => this.selectedOptions().slice(0, Math.max(this.maxTags(), 0)));
  protected readonly hiddenTags = computed(() => this.selectedOptions().length - this.tags().length);

  protected readonly filtered = computed(() => {
    const query = this.query().trim().toLocaleLowerCase();
    if (!query) return this.options();
    return this.options().filter((option) =>
      `${option.label} ${option.description ?? ''}`.toLocaleLowerCase().includes(query),
    );
  });

  protected readonly activeId = computed(() => {
    const index = this.activeIndex();
    return this.open() && index >= 0 && index < this.filtered().length ? this.optionId(index) : null;
  });

  private typeahead = '';
  private typeaheadTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    super();
    // Injecting NgControl eagerly would be circular (we are its value accessor).
    afterNextRender(() => {
      const control = this.injector.get(NgControl, null, { self: true, optional: true })?.control;
      if (!control) return;
      const sync = () => this.controlInvalid.set(control.invalid && (control.touched || control.dirty));
      control.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(sync);
      sync();
    });

    afterRenderEffect(() => this.searchInput()?.nativeElement.focus());

    afterRenderEffect(() => {
      const id = this.activeId();
      if (id) this.host.querySelector(`#${id}`)?.scrollIntoView({ block: 'nearest' });
    });

    this.destroyRef.onDestroy(() => clearTimeout(this.typeaheadTimer));
  }

  focus(): void {
    this.trigger().nativeElement.focus();
  }

  protected optionId(index: number): string {
    return `${this.listId}-${index}`;
  }

  protected isSelected(option: DropdownOption<T>): boolean {
    const same = this.compareWith();
    return this.values().some((value) => same(option.value, value));
  }

  protected toggle(): void {
    if (this.open()) this.close(true);
    else this.show();
  }

  protected show(): void {
    if (this.isDisabled() || this.open()) return;
    const rect = this.trigger().nativeElement.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    this.dropUp.set(below < PANEL_SPACE && rect.top > below);
    this.query.set('');
    const current = this.options().findIndex((option) => this.isSelected(option));
    this.activeIndex.set(current >= 0 ? current : this.step(-1, 1));
    this.open.set(true);
  }

  protected close(refocus: boolean): void {
    if (!this.open()) return;
    this.open.set(false);
    this.query.set('');
    this.onTouched();
    if (refocus) this.focus();
  }

  protected choose(option: DropdownOption<T> | undefined): void {
    if (!option || option.disabled) return;
    if (!this.multiple()) {
      this.commit(option.value);
      this.close(true);
      return;
    }
    const same = this.compareWith();
    const values = this.values();
    this.commit(
      this.isSelected(option)
        ? values.filter((value) => !same(option.value, value))
        : [...values, option.value],
    );
  }

  /** Multiple mode: add every enabled option that matches the current search. */
  protected selectAll(): void {
    const missing = this.filtered().filter((option) => !option.disabled && !this.isSelected(option));
    this.commit([...this.values(), ...missing.map((option) => option.value)]);
  }

  protected clear(): void {
    this.commit(this.emptyValue);
  }

  protected onSearch(query: string): void {
    this.query.set(query);
    this.activeIndex.set(this.step(-1, 1));
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (!this.open()) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        this.show();
      } else if (event.key === 'Backspace' && this.multiple() && this.values().length) {
        event.preventDefault();
        this.commit(this.values().slice(0, -1));
      } else if (this.isPrintable(event)) {
        event.preventDefault();
        this.show();
        if (this.searchable()) this.onSearch(event.key);
        else this.typeAhead(event.key);
      }
      return;
    }

    if (event.key === ' ' && !this.typeahead) {
      event.preventDefault();
      this.choose(this.filtered()[this.activeIndex()]);
    } else if (this.isPrintable(event)) {
      event.preventDefault();
      this.typeAhead(event.key);
    } else {
      this.onListKeydown(event, true);
    }
  }

  /** Keys shared by the trigger (while open) and the search box. */
  protected onListKeydown(event: KeyboardEvent, allowHomeEnd = false): void {
    const last = this.filtered().length;
    switch (event.key) {
      case 'ArrowDown':
        this.activeIndex.set(this.step(this.activeIndex(), 1));
        break;
      case 'ArrowUp':
        if (event.altKey) {
          if (this.multiple()) this.close(true);
          else this.choose(this.filtered()[this.activeIndex()]);
          break;
        }
        this.activeIndex.set(this.step(this.activeIndex(), -1));
        break;
      case 'Home':
        if (!allowHomeEnd) return;
        this.activeIndex.set(this.step(-1, 1));
        break;
      case 'End':
        if (!allowHomeEnd) return;
        this.activeIndex.set(this.step(last, -1));
        break;
      case 'Enter':
        this.choose(this.filtered()[this.activeIndex()]);
        break;
      case 'Escape':
        event.stopPropagation();
        this.close(true);
        break;
      case 'Tab':
        this.close(false);
        return;
      default:
        return;
    }
    event.preventDefault();
  }

  protected onTriggerBlur(): void {
    if (!this.open()) this.onTouched();
  }

  protected onDocumentPointerDown(event: Event): void {
    if (this.open() && !this.host.contains(event.target as Node)) this.close(false);
  }

  /** Next enabled index from `from` in `direction`; stays put at the ends. */
  private step(from: number, direction: 1 | -1): number {
    const options = this.filtered();
    for (let i = from + direction; i >= 0 && i < options.length; i += direction) {
      if (!options[i].disabled) return i;
    }
    return from >= 0 && from < options.length ? from : -1;
  }

  private isPrintable(event: KeyboardEvent): boolean {
    return event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
  }

  /** Jump to the next option whose label starts with what was typed in the last 500ms. */
  private typeAhead(char: string): void {
    clearTimeout(this.typeaheadTimer);
    this.typeaheadTimer = setTimeout(() => (this.typeahead = ''), 500);
    this.typeahead += char.toLocaleLowerCase();

    const options = this.filtered();
    const start = this.typeahead.length === 1 ? this.activeIndex() + 1 : this.activeIndex();
    for (let n = 0; n < options.length; n++) {
      const i = (start + n + options.length) % options.length;
      const option = options[i];
      if (!option.disabled && option.label.toLocaleLowerCase().startsWith(this.typeahead)) {
        this.activeIndex.set(i);
        return;
      }
    }
  }
}
