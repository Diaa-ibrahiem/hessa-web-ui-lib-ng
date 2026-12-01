import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  signal,
} from '@angular/core';
import { HsIcon } from '../../atoms/icon';
import { Lang, UiLocale, ValueControl, provideValueAccessor } from '../../core';
import {
  CalendarMode,
  CalendarValue,
  CalendarView,
  DateInput,
  DateRange,
  YEARS_PER_PAGE,
  addDays,
  addMonths,
  clampDate,
  compareDays,
  isRange,
  monthIndex,
  sameDay,
  startOfDay,
  toDate,
  weekStartFor,
} from './date-utils';

/** Accessible names for the calendar's buttons. Defaults follow `UiLocale`. */
export interface CalendarLabels {
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  previousYears: string;
  nextYears: string;
  /** Added to the month/year button in the day view. */
  chooseYear: string;
  /** Added to the month/year button in the month and year views. */
  chooseDay: string;
}

const LABELS: Record<Lang, CalendarLabels> = {
  en: {
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    previousYear: 'Previous year',
    nextYear: 'Next year',
    previousYears: 'Previous years',
    nextYears: 'Next years',
    chooseYear: 'choose year and month',
    chooseDay: 'back to days',
  },
  ar: {
    previousMonth: 'الشهر السابق',
    nextMonth: 'الشهر التالي',
    previousYear: 'السنة السابقة',
    nextYear: 'السنة التالية',
    previousYears: 'السنوات السابقة',
    nextYears: 'السنوات التالية',
    chooseYear: 'اختر السنة والشهر',
    chooseDay: 'العودة إلى الأيام',
  },
};

interface DayCell {
  key: number;
  date: Date;
  label: string;
  aria: string;
  outside: boolean;
  disabled: boolean;
  today: boolean;
  active: boolean;
  marked: boolean;
  /** aria-selected: the picked day, both range ends and the days between them. */
  selected: boolean;
  /** Drawn as a filled circle: the picked day or a range end. */
  edge: boolean;
  bandStart: boolean;
  bandEnd: boolean;
  inBand: boolean;
  /** Range end under the pointer before the second click. */
  previewEnd: boolean;
}

interface PeriodCell {
  key: number;
  date: Date;
  label: string;
  aria: string;
  disabled: boolean;
  selected: boolean;
  current: boolean;
  active: boolean;
}

/** 4 Jan 2026 is a Sunday: the base for weekday names. */
const A_SUNDAY = new Date(2026, 0, 4);

const chunk = <T>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, i * size + size),
  );

const toDates = (dates: readonly DateInput[]): Date[] =>
  dates.map(toDate).filter((date): date is Date => !!date);

/**
 * Inline month calendar (ARIA grid) with month and year views, min/max and custom
 * disabled dates, single or range selection, and full keyboard support. Week start,
 * month and day names and digits follow `UiLocale`; arrow keys mirror in RTL.
 *
 * <hs-calendar [(value)]="date" min="2026-01-01" [dateFilter]="noFridays" />
 * <hs-calendar mode="range" [(value)]="range" [marked]="sessionDays" />
 *
 * Works with `[(value)]`, ngModel and reactive forms. In range mode the value is a
 * `DateRange` whose `end` is `null` until the second date is picked.
 */
@Component({
  selector: 'hs-calendar',
  imports: [HsIcon],
  templateUrl: './calendar.html',
  styleUrl: './calendar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideValueAccessor(() => HsCalendar)],
  host: {
    '[class.is-disabled]': 'isDisabled()',
    '[attr.aria-label]': 'ariaLabel() || null',
    role: 'group',
  },
})
export class HsCalendar extends ValueControl<CalendarValue> {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly locale = inject(UiLocale);

  readonly value = model<CalendarValue>(null);
  readonly mode = input<CalendarMode>('single');
  /** Earliest pickable day. Accepts a Date, `YYYY-MM-DD` or a timestamp. */
  readonly min = input<Date | null, DateInput>(null, { transform: toDate });
  readonly max = input<Date | null, DateInput>(null, { transform: toDate });
  /** Return `false` to disable a day (e.g. weekends, fully booked days). */
  readonly dateFilter = input<((date: Date) => boolean) | null>(null);
  /** Days that get a dot, such as days with sessions. */
  readonly marked = input<Date[], readonly DateInput[]>([], { transform: toDates });
  /** 0 = Sunday … 6 = Saturday. Defaults to the locale's (Saturday for Egypt). */
  readonly weekStart = input<number | null>(null);
  readonly startView = input<CalendarView>('day');
  /** Day to show when nothing is picked. Defaults to today. */
  readonly startAt = input<Date | null, DateInput>(null, { transform: toDate });
  /** Show the greyed-out days of the previous and next month. */
  readonly showOutsideDays = input(true, { transform: booleanAttribute });
  readonly labels = input<Partial<CalendarLabels>>({});
  readonly ariaLabel = input('');

  readonly view = linkedSignal(() => this.startView());

  protected readonly emptyValue: CalendarValue = null;
  protected readonly hovered = signal<Date | null>(null);
  private readonly today = startOfDay(new Date());
  /** Set when focus should follow the active cell after the next render. */
  private focusPending = false;

  protected readonly text = computed(() => ({ ...LABELS[this.locale.lang()], ...this.labels() }));

  /** The value as a range; in single mode `start` is the picked day. */
  private readonly range = computed<DateRange>(() => {
    const value = this.value();
    return isRange(value) ? value : { start: value, end: null };
  });

  private readonly pending = computed(
    () => this.mode() === 'range' && !!this.range().start && !this.range().end,
  );

  /** Day with keyboard focus; its month (or year) is the one on screen. */
  protected readonly activeDate = linkedSignal(() => {
    const { start, end } = this.range();
    return clampDate(end ?? start ?? this.startAt() ?? this.today, this.min(), this.max());
  });

  private readonly formats = computed(() => {
    const locale = this.locale.intl();
    const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options);
    return {
      day: format({ day: 'numeric' }),
      full: format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      month: format({ month: 'short' }),
      monthYear: format({ month: 'long', year: 'numeric' }),
      year: format({ year: 'numeric' }),
      // Arabic short names are whole words ("الأربعاء"); single letters fit the column.
      weekday: format({ weekday: this.locale.lang() === 'ar' ? 'narrow' : 'short' }),
      weekdayLong: format({ weekday: 'long' }),
    };
  });

  protected readonly firstDay = computed(
    () => this.weekStart() ?? weekStartFor(this.locale.intl()),
  );

  protected readonly weekdays = computed(() => {
    const { weekday, weekdayLong } = this.formats();
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(A_SUNDAY, (this.firstDay() + i) % 7);
      return { short: weekday.format(date), long: weekdayLong.format(date) };
    });
  });

  /** Six weeks, always, so the calendar keeps its height from month to month. */
  protected readonly weeks = computed<DayCell[][]>(() => {
    const active = this.activeDate();
    const first = new Date(active.getFullYear(), active.getMonth(), 1);
    const gridStart = addDays(first, -((first.getDay() - this.firstDay() + 7) % 7));

    const ranged = this.mode() === 'range';
    const { start, end } = this.range();
    const hovered = this.pending() ? this.hovered() : null;
    const bandTo = ranged ? (end ?? hovered) : null;
    const band = !!start && !!bandTo && compareDays(bandTo, start) > 0;
    const marked = this.marked();
    const { day, full } = this.formats();

    const cells = Array.from({ length: 42 }, (_, i): DayCell => {
      const date = addDays(gridStart, i);
      const isStart = sameDay(date, start);
      const isEnd = ranged && sameDay(date, end);
      const inBand = band && compareDays(date, start!) > 0 && compareDays(date, bandTo!) < 0;
      return {
        key: date.getTime(),
        date,
        label: day.format(date),
        aria: full.format(date),
        outside: date.getMonth() !== active.getMonth(),
        disabled: this.isDateDisabled(date),
        today: sameDay(date, this.today),
        active: sameDay(date, active),
        marked: marked.some((m) => sameDay(m, date)),
        selected: isStart || isEnd || (!!end && inBand),
        edge: isStart || isEnd,
        bandStart: band && isStart,
        bandEnd: band && sameDay(date, bandTo),
        inBand,
        previewEnd: band && !end && sameDay(date, bandTo),
      };
    });
    return chunk(cells, 7);
  });

  protected readonly yearPageStart = computed(
    () => Math.floor(this.activeDate().getFullYear() / YEARS_PER_PAGE) * YEARS_PER_PAGE,
  );

  /** Cells of the month (3 per row) or year (4 per row) view. */
  protected readonly periods = computed<PeriodCell[][]>(() => {
    const view = this.view();
    if (view === 'day') return [];
    const active = this.activeDate();
    const picked = this.range().start;
    const [min, max] = [this.min(), this.max()];
    const { month, monthYear, year } = this.formats();

    if (view === 'month') {
      const months = Array.from({ length: 12 }, (_, m): PeriodCell => {
        const date = new Date(active.getFullYear(), m, 1);
        const index = monthIndex(date);
        return {
          key: m,
          date,
          label: month.format(date),
          aria: monthYear.format(date),
          active: m === active.getMonth(),
          selected: !!picked && monthIndex(picked) === index,
          current: monthIndex(this.today) === index,
          disabled:
            this.isDisabled() ||
            (!!min && index < monthIndex(min)) ||
            (!!max && index > monthIndex(max)),
        };
      });
      return chunk(months, 3);
    }

    const years = Array.from({ length: YEARS_PER_PAGE }, (_, i): PeriodCell => {
      const y = this.yearPageStart() + i;
      const date = new Date(y, 0, 1);
      return {
        key: y,
        date,
        label: year.format(date),
        aria: year.format(date),
        active: y === active.getFullYear(),
        selected: picked?.getFullYear() === y,
        current: this.today.getFullYear() === y,
        disabled:
          this.isDisabled() || (!!min && y < min.getFullYear()) || (!!max && y > max.getFullYear()),
      };
    });
    return chunk(years, 4);
  });

  protected readonly periodLabel = computed(() => {
    const { monthYear, year } = this.formats();
    const active = this.activeDate();
    switch (this.view()) {
      case 'day':
        return monthYear.format(active);
      case 'month':
        return year.format(active);
      case 'year': {
        const from = this.yearPageStart();
        return `${year.format(new Date(from, 0, 1))} – ${year.format(new Date(from + YEARS_PER_PAGE - 1, 0, 1))}`;
      }
    }
  });

  protected readonly navLabels = computed(() => {
    const text = this.text();
    switch (this.view()) {
      case 'day':
        return { previous: text.previousMonth, next: text.nextMonth };
      case 'month':
        return { previous: text.previousYear, next: text.nextYear };
      case 'year':
        return { previous: text.previousYears, next: text.nextYears };
    }
  });

  protected readonly canGoBack = computed(() => this.canPage(-1));
  protected readonly canGoForward = computed(() => this.canPage(1));

  constructor() {
    super();
    afterRenderEffect(() => {
      this.activeDate();
      this.view();
      if (!this.focusPending) return;
      this.focusPending = false;
      this.focus();
    });
  }

  /** Moves focus to the active day (or month/year) cell. */
  focus(): void {
    this.host.querySelector<HTMLElement>('.grid [tabindex="0"]')?.focus();
  }

  protected isDateDisabled(date: Date): boolean {
    const [min, max, filter] = [this.min(), this.max(), this.dateFilter()];
    return (
      this.isDisabled() ||
      (!!min && compareDays(date, min) < 0) ||
      (!!max && compareDays(date, max) > 0) ||
      (!!filter && !filter(date))
    );
  }

  protected select(date: Date): void {
    if (this.isDateDisabled(date)) return;
    if (this.mode() === 'single') {
      this.commit(date);
    } else {
      const { start, end } = this.range();
      const restart = !start || !!end || compareDays(date, start) < 0;
      this.commit(restart ? { start: date, end: null } : { start, end: date });
      this.hovered.set(null);
    }
    this.onTouched();
  }

  protected pickPeriod(cell: PeriodCell): void {
    if (cell.disabled) return;
    const active = this.activeDate();
    const months =
      this.view() === 'month'
        ? cell.date.getMonth() - active.getMonth()
        : (cell.date.getFullYear() - active.getFullYear()) * 12;
    this.activeDate.set(clampDate(addMonths(active, months), this.min(), this.max()));
    this.view.set(this.view() === 'month' ? 'day' : 'month');
    this.focusPending = true;
  }

  protected onHover(date: Date): void {
    if (this.pending()) this.hovered.set(date);
  }

  protected toggleView(): void {
    this.view.set(this.view() === 'day' ? 'year' : 'day');
  }

  protected page(direction: 1 | -1): void {
    const months = { day: 1, month: 12, year: 12 * YEARS_PER_PAGE }[this.view()];
    this.move(addMonths(this.activeDate(), direction * months), false);
  }

  protected onGridKeydown(event: KeyboardEvent): void {
    const view = this.view();
    const active = this.activeDate();
    const rtl = this.locale.isRtl();
    // One step is a day, a month or a year depending on the view.
    const by = (steps: number) =>
      view === 'day'
        ? addDays(active, steps)
        : addMonths(active, view === 'month' ? steps : steps * 12);
    const columns = { day: 7, month: 3, year: 4 }[view];
    // Position of the active cell in its row (day view) or page (month/year views).
    const position =
      view === 'day'
        ? (active.getDay() - this.firstDay() + 7) % 7
        : view === 'month'
          ? active.getMonth()
          : active.getFullYear() - this.yearPageStart();
    const last = { day: 6, month: 11, year: YEARS_PER_PAGE - 1 }[view];
    const pageMonths = { day: event.shiftKey ? 12 : 1, month: 12, year: 12 * YEARS_PER_PAGE }[view];

    let next: Date;
    switch (event.key) {
      case 'ArrowLeft':
        next = by(rtl ? 1 : -1);
        break;
      case 'ArrowRight':
        next = by(rtl ? -1 : 1);
        break;
      case 'ArrowUp':
        next = by(-columns);
        break;
      case 'ArrowDown':
        next = by(columns);
        break;
      case 'Home':
        next = by(-position);
        break;
      case 'End':
        next = by(last - position);
        break;
      case 'PageUp':
        next = addMonths(active, -pageMonths);
        break;
      case 'PageDown':
        next = addMonths(active, pageMonths);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (view === 'day') this.select(active);
        else this.pickPeriod(this.periods().flat().find((cell) => cell.active)!);
        return;
      default:
        return;
    }
    event.preventDefault();
    this.move(next, true);
  }

  private move(date: Date, focus: boolean): void {
    const next = clampDate(date, this.min(), this.max());
    if (sameDay(next, this.activeDate())) return;
    this.activeDate.set(next);
    if (this.pending()) this.hovered.set(next);
    this.focusPending = focus;
  }

  private canPage(direction: 1 | -1): boolean {
    const limit = direction < 0 ? this.min() : this.max();
    if (!limit) return true;
    const active = this.activeDate();
    const [here, there] = {
      day: [monthIndex(active), monthIndex(limit)],
      month: [active.getFullYear(), limit.getFullYear()],
      year: [
        direction < 0 ? this.yearPageStart() : this.yearPageStart() + YEARS_PER_PAGE - 1,
        limit.getFullYear(),
      ],
    }[this.view()];
    return direction < 0 ? here > there : here < there;
  }
}
