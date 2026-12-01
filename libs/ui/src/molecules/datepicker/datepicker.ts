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
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgControl } from '@angular/forms';
import { HsIcon } from '../../atoms/icon';
import { FormFieldControl, Lang, UiLocale, ValueControl, provideValueAccessor, uid } from '../../core';
import { CalendarLabels, HsCalendar } from '../calendar/calendar';
import {
  CalendarMode,
  CalendarValue,
  CalendarView,
  DateInput,
  isRange,
  toDate,
} from '../calendar/date-utils';

/** Room the panel needs below/after the trigger before it flips up/to the end. */
const PANEL_HEIGHT = 400;
const PANEL_WIDTH = 330;

const TEXT: Record<Lang, { placeholder: string; rangePlaceholder: string; clear: string; dialog: string }> = {
  en: {
    placeholder: 'Select a date',
    rangePlaceholder: 'Select dates',
    clear: 'Clear date',
    dialog: 'Choose date',
  },
  ar: {
    placeholder: 'اختر التاريخ',
    rangePlaceholder: 'اختر الفترة',
    clear: 'مسح التاريخ',
    dialog: 'اختر التاريخ',
  },
};

const toDates = (dates: readonly DateInput[]): Date[] =>
  dates.map(toDate).filter((date): date is Date => !!date);

/**
 * Date field that opens an <hs-calendar> in a popup. Picks a single day or, with
 * `mode="range"`, a start and end day (the value is set once both are picked).
 * Works with `[(value)]`, ngModel and reactive forms, and inside <hs-form-field>.
 *
 * <hs-form-field label="Session date" error="Pick a date">
 *   <hs-datepicker formControlName="date" min="2026-12-01" clearable />
 * </hs-form-field>
 *
 * <hs-datepicker mode="range" [(value)]="period" [format]="{ day: 'numeric', month: 'short' }" />
 */
@Component({
  selector: 'hs-datepicker',
  imports: [HsIcon, HsCalendar],
  templateUrl: './datepicker.html',
  styleUrl: './datepicker.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideValueAccessor(() => HsDatepicker),
    { provide: FormFieldControl, useExisting: HsDatepicker },
  ],
  host: {
    '[class.is-open]': 'open()',
    '[class.has-clear]': 'showClear()',
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class HsDatepicker extends ValueControl<CalendarValue> implements FormFieldControl {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly locale = inject(UiLocale);

  readonly value = model<CalendarValue>(null);
  readonly mode = input<CalendarMode>('single');
  /** Whether the calendar is showing. Two-way bindable. */
  readonly open = model(false);
  /** Defaults to a localized "Select a date". */
  readonly placeholder = input('');
  /** How the picked date is shown in the field (Intl options). */
  readonly format = input<Intl.DateTimeFormatOptions>({ dateStyle: 'medium' });
  /** Adds a button that empties the field. */
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly clearLabel = input('');
  readonly min = input<Date | null, DateInput>(null, { transform: toDate });
  readonly max = input<Date | null, DateInput>(null, { transform: toDate });
  readonly dateFilter = input<((date: Date) => boolean) | null>(null);
  readonly marked = input<Date[], readonly DateInput[]>([], { transform: toDates });
  readonly weekStart = input<number | null>(null);
  readonly startView = input<CalendarView>('day');
  readonly startAt = input<Date | null, DateInput>(null, { transform: toDate });
  readonly calendarLabels = input<Partial<CalendarLabels>>({});
  /** Accessible name when the datepicker is not inside <hs-form-field>. */
  readonly ariaLabel = input('');
  readonly id = input(uid('hs-datepicker'));
  /** Force the error look without a form control. */
  readonly error = input(false, { transform: booleanAttribute });

  /** Set by the surrounding form field. */
  readonly describedBy = signal<string | null>(null);

  protected readonly emptyValue: CalendarValue = null;
  protected readonly panelId = uid('hs-datepicker-panel');
  protected readonly dropUp = signal(false);
  protected readonly alignEnd = signal(false);
  /** What the open calendar shows: a half-picked range lives here until it is complete. */
  protected readonly draft = signal<CalendarValue>(null);

  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly calendar = viewChild(HsCalendar);
  private focusCalendar = false;

  private readonly controlInvalid = signal(false);
  readonly invalid = computed(() => this.error() || this.controlInvalid());

  protected readonly text = computed(() => TEXT[this.locale.lang()]);

  protected readonly display = computed(() => {
    const value = this.value();
    const format = new Intl.DateTimeFormat(this.locale.intl(), this.format());
    if (value instanceof Date) return format.format(value);
    if (isRange(value) && value.start) {
      return value.end ? format.formatRange(value.start, value.end) : `${format.format(value.start)} –`;
    }
    return '';
  });

  protected readonly placeholderText = computed(
    () =>
      this.placeholder() ||
      (this.mode() === 'range' ? this.text().rangePlaceholder : this.text().placeholder),
  );

  protected readonly showClear = computed(
    () => this.clearable() && !this.isDisabled() && !!this.display(),
  );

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

    afterRenderEffect(() => {
      const calendar = this.calendar();
      if (!calendar || !this.focusCalendar) return;
      this.focusCalendar = false;
      calendar.focus();
    });
  }

  focus(): void {
    this.trigger().nativeElement.focus();
  }

  protected toggle(): void {
    if (this.open()) this.close(true);
    else this.show();
  }

  protected show(): void {
    if (this.isDisabled() || this.open()) return;
    const rect = this.trigger().nativeElement.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    this.dropUp.set(below < PANEL_HEIGHT && rect.top > below);
    const after = this.locale.isRtl() ? rect.right : window.innerWidth - rect.left;
    this.alignEnd.set(after < PANEL_WIDTH && rect.width < PANEL_WIDTH);
    this.draft.set(this.value());
    this.focusCalendar = true;
    this.open.set(true);
  }

  protected close(refocus: boolean): void {
    if (!this.open()) return;
    this.open.set(false);
    this.onTouched();
    if (refocus) this.focus();
  }

  protected onPick(value: CalendarValue): void {
    this.draft.set(value);
    if (isRange(value) && !value.end) return;
    this.commit(value);
    this.close(true);
  }

  protected clear(): void {
    this.commit(null);
    this.onTouched();
    this.focus();
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.show();
    }
  }

  protected onPanelKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    this.close(true);
  }

  protected onTriggerBlur(): void {
    if (!this.open()) this.onTouched();
  }

  /** Tabbing out of the popup closes it. */
  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && !this.host.contains(next)) this.close(false);
  }

  protected onDocumentPointerDown(event: Event): void {
    if (this.open() && !this.host.contains(event.target as Node)) this.close(false);
  }
}
