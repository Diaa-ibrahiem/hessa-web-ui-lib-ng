/** A picked span of days. `end` stays `null` while the second date is being chosen. */
export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export type CalendarMode = 'single' | 'range';
export type CalendarView = 'day' | 'month' | 'year';
/** `Date` in single mode, `DateRange` in range mode, `null` when nothing is picked. */
export type CalendarValue = Date | DateRange | null;
/** Dates may be passed as `Date`, a `YYYY-MM-DD` string (local time) or a timestamp. */
export type DateInput = Date | string | number | null | undefined;

/** Years shown per page in the year view (6 rows × 4). */
export const YEARS_PER_PAGE = 24;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const addDays = (date: Date, days: number): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Adds months, clamping the day so Jan 31 + 1 month is Feb 28/29, not Mar 3. */
export const addMonths = (date: Date, months: number): Date => {
  const first = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), lastDay));
};

/** Months since year 0, so two months compare with `<`. */
export const monthIndex = (date: Date): number => date.getFullYear() * 12 + date.getMonth();

export const sameDay = (a: Date | null | undefined, b: Date | null | undefined): boolean =>
  !!a &&
  !!b &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/** Negative when `a` is before `b`, ignoring time of day. */
export const compareDays = (a: Date, b: Date): number =>
  startOfDay(a).getTime() - startOfDay(b).getTime();

export const clampDate = (date: Date, min: Date | null, max: Date | null): Date => {
  if (min && compareDays(date, min) < 0) return min;
  if (max && compareDays(date, max) > 0) return max;
  return date;
};

/** Parses a date input to local midnight; `null` for empty or invalid input. */
export const toDate = (value: DateInput): Date | null => {
  if (value == null || value === '') return null;
  if (typeof value === 'string') {
    // `new Date('2026-12-01')` is UTC midnight, which is the previous day west of Greenwich.
    const match = ISO_DATE.exec(value);
    if (match) return new Date(+match[1], +match[2] - 1, +match[3]);
  }
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : startOfDay(date);
};

export const isRange = (value: CalendarValue): value is DateRange =>
  !!value && !(value instanceof Date);

/** First day of the week for a locale (0 = Sunday … 6 = Saturday), Sunday if unknown. */
export const weekStartFor = (locale: string): number => {
  try {
    const info = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const firstDay = (info.getWeekInfo?.() ?? info.weekInfo)?.firstDay;
    return firstDay ? firstDay % 7 : 0;
  } catch {
    return 0;
  }
};
