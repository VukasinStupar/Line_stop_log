export type LocalDateParts = {
  year: number;
  month: number;
  day: number;
};

export type LocalDateTimeParts = LocalDateParts & {
  hour: number;
  minute: number;
};

export type CalendarMonth = Pick<LocalDateParts, "year" | "month">;

export const DATE_TIME_DISPLAY_PLACEHOLDER = "dd.mm.yyyy hh:mm";

const LOCAL_DATE_TIME_VALUE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;
const TWO_DIGITS = 2;
const FOUR_DIGITS = 4;
const FIRST_MONTH_OFFSET = 1;
const DAYS_PER_WEEK = 7;
const CALENDAR_WEEK_COUNT = 6;
const MONDAY_FIRST_WEEKDAY_SHIFT = 6;

function padNumber(value: number, length: number = TWO_DIGITS): string {
  return String(value).padStart(length, "0");
}

export function toLocalDateParts(date: Date): LocalDateParts {
  return { year: date.getFullYear(), month: date.getMonth() + FIRST_MONTH_OFFSET, day: date.getDate() };
}

function toLocalDate(parts: LocalDateParts): Date {
  return new Date(parts.year, parts.month - FIRST_MONTH_OFFSET, parts.day);
}

export function parseLocalDateTimeValue(value: string): LocalDateTimeParts | null {
  const match = LOCAL_DATE_TIME_VALUE_PATTERN.exec(value);
  if (match === null) {
    return null;
  }
  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  return { year, month, day, hour, minute };
}

export function toLocalDateKey(parts: LocalDateParts): string {
  return `${padNumber(parts.year, FOUR_DIGITS)}-${padNumber(parts.month)}-${padNumber(parts.day)}`;
}

export function toLocalDateTimeValue(parts: LocalDateTimeParts): string {
  return `${toLocalDateKey(parts)}T${padNumber(parts.hour)}:${padNumber(parts.minute)}`;
}

export function formatTimePart(value: number): string {
  return padNumber(value);
}

export function formatLocalDateTimeDisplay(value: string): string {
  const parts = parseLocalDateTimeValue(value);
  if (parts === null) {
    return "";
  }
  const date = `${padNumber(parts.day)}.${padNumber(parts.month)}.${padNumber(parts.year, FOUR_DIGITS)}`;
  return `${date} ${padNumber(parts.hour)}:${padNumber(parts.minute)}`;
}

export function addDays(parts: LocalDateParts, dayCount: number): LocalDateParts {
  return toLocalDateParts(new Date(parts.year, parts.month - FIRST_MONTH_OFFSET, parts.day + dayCount));
}

export function addMonths(month: CalendarMonth, monthCount: number): CalendarMonth {
  const { year, month: shiftedMonth } = toLocalDateParts(
    new Date(month.year, month.month - FIRST_MONTH_OFFSET + monthCount, 1),
  );
  return { year, month: shiftedMonth };
}

export function isSameCalendarMonth(parts: CalendarMonth, month: CalendarMonth): boolean {
  return parts.year === month.year && parts.month === month.month;
}

export function buildCalendarDays(month: CalendarMonth): LocalDateParts[] {
  const firstDay: LocalDateParts = { ...month, day: 1 };
  const leadingDayCount = (toLocalDate(firstDay).getDay() + MONDAY_FIRST_WEEKDAY_SHIFT) % DAYS_PER_WEEK;
  const firstShownDay = addDays(firstDay, -leadingDayCount);
  return Array.from({ length: DAYS_PER_WEEK * CALENDAR_WEEK_COUNT }, (_, index) => addDays(firstShownDay, index));
}

export function isDateKeyOutsideRange(dateKey: string, min: string | undefined, max: string | undefined): boolean {
  const minDateKey = min?.slice(0, dateKey.length);
  const maxDateKey = max?.slice(0, dateKey.length);
  return (minDateKey !== undefined && dateKey < minDateKey) || (maxDateKey !== undefined && dateKey > maxDateKey);
}

const fullDateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const monthTitleFormatter = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

export function formatFullDateLabel(parts: LocalDateParts): string {
  return fullDateFormatter.format(toLocalDate(parts));
}

export function formatCalendarMonthTitle(month: CalendarMonth): string {
  return monthTitleFormatter.format(toLocalDate({ ...month, day: 1 }));
}

export const DAYS_IN_WEEK = DAYS_PER_WEEK;
