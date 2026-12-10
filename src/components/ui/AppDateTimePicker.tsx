import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AppButton } from "./AppButton";
import { joinClassNames } from "./joinClassNames";
import {
  DAYS_IN_WEEK,
  addDays,
  addMonths,
  buildCalendarDays,
  formatCalendarMonthTitle,
  formatFullDateLabel,
  formatTimePart,
  isDateKeyOutsideRange,
  isSameCalendarMonth,
  parseLocalDateTimeValue,
  toLocalDateKey,
  toLocalDateParts,
  toLocalDateTimeValue,
  type CalendarMonth,
  type LocalDateParts,
} from "./localDateTimeValue";
import styles from "./AppDateTimePicker.module.css";

const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;
const HOUR_OPTIONS = Array.from({ length: HOURS_PER_DAY }, (_, hour) => hour);
const MINUTE_OPTIONS = Array.from({ length: MINUTES_PER_HOUR }, (_, minute) => minute);
const WEEKDAY_SHORT_LABELS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const DAY_STEP_BY_KEY: Partial<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -DAYS_IN_WEEK,
  ArrowDown: DAYS_IN_WEEK,
};

type AppDateTimePickerProps = {
  pickerId: string;
  title: string;
  value: string;
  min?: string;
  max?: string;
  onCommit: (value: string) => void;
  onDismiss: () => void;
};

type InitialPickerState = {
  selectedDate: LocalDateParts | null;
  focusedDate: LocalDateParts;
  todayKey: string;
  hour: number;
  minute: number;
};

function createInitialPickerState(value: string): InitialPickerState {
  const now = new Date();
  const today = toLocalDateParts(now);
  const valueParts = parseLocalDateTimeValue(value);
  return {
    selectedDate: valueParts,
    focusedDate: valueParts ?? today,
    todayKey: toLocalDateKey(today),
    hour: valueParts?.hour ?? now.getHours(),
    minute: valueParts?.minute ?? now.getMinutes(),
  };
}

function toCalendarMonth(parts: LocalDateParts): CalendarMonth {
  return { year: parts.year, month: parts.month };
}

export function AppDateTimePicker({ pickerId, title, value, min, max, onCommit, onDismiss }: AppDateTimePickerProps) {
  const titleId = useId();
  const hourSelectId = useId();
  const minuteSelectId = useId();
  const [initialState] = useState(() => createInitialPickerState(value));
  const [selectedDate, setSelectedDate] = useState(initialState.selectedDate);
  const [focusedDate, setFocusedDate] = useState(initialState.focusedDate);
  const [visibleMonth, setVisibleMonth] = useState(() => toCalendarMonth(initialState.focusedDate));
  const [hour, setHour] = useState(initialState.hour);
  const [minute, setMinute] = useState(initialState.minute);
  const dayGridRef = useRef<HTMLDivElement>(null);
  const shouldFocusDayRef = useRef(true);

  const focusedDateKey = toLocalDateKey(focusedDate);
  const selectedDateKey = selectedDate === null ? null : toLocalDateKey(selectedDate);
  const tabbableDateKey = isSameCalendarMonth(focusedDate, visibleMonth)
    ? focusedDateKey
    : toLocalDateKey({ ...visibleMonth, day: 1 });
  const monthTitle = formatCalendarMonthTitle(visibleMonth);

  useEffect(() => {
    if (!shouldFocusDayRef.current) {
      return;
    }
    shouldFocusDayRef.current = false;
    dayGridRef.current?.querySelector<HTMLButtonElement>(`[data-date-key="${focusedDateKey}"]`)?.focus();
  }, [focusedDateKey]);

  function showMonth(monthCount: number) {
    setVisibleMonth((month) => addMonths(month, monthCount));
  }

  function moveDayFocus(event: KeyboardEvent<HTMLButtonElement>, day: LocalDateParts) {
    const dayStep = DAY_STEP_BY_KEY[event.key];
    if (dayStep === undefined) {
      return;
    }
    event.preventDefault();
    const nextFocusedDate = addDays(day, dayStep);
    shouldFocusDayRef.current = true;
    setFocusedDate(nextFocusedDate);
    setVisibleMonth(toCalendarMonth(nextFocusedDate));
  }

  function selectDay(day: LocalDateParts) {
    if (isDateKeyOutsideRange(toLocalDateKey(day), min, max)) {
      return;
    }
    setSelectedDate(day);
    setFocusedDate(day);
    setVisibleMonth(toCalendarMonth(day));
  }

  function commit() {
    if (selectedDate !== null) {
      onCommit(toLocalDateTimeValue({ ...selectedDate, hour, minute }));
    }
  }

  function dismissOnEscape(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onDismiss();
    }
  }

  return (
    <div
      id={pickerId}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      onKeyDown={dismissOnEscape}
      className={styles.appDateTimePickerPanel}
    >
      <p id={titleId} className={styles.appDateTimePickerTitle}>
        {title}
      </p>
      <div className={styles.appDateTimePickerMonthBar}>
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => showMonth(-1)}
          className={styles.appDateTimePickerMonthButton}
        >
          <span aria-hidden="true">&lsaquo;</span>
        </button>
        <p aria-live="polite" className={styles.appDateTimePickerMonthTitle}>
          {monthTitle}
        </p>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => showMonth(1)}
          className={styles.appDateTimePickerMonthButton}
        >
          <span aria-hidden="true">&rsaquo;</span>
        </button>
      </div>
      <div aria-hidden="true" className={styles.appDateTimePickerWeekdays}>
        {WEEKDAY_SHORT_LABELS.map((weekdayLabel) => (
          <span key={weekdayLabel} className={styles.appDateTimePickerWeekday}>
            {weekdayLabel}
          </span>
        ))}
      </div>
      <div ref={dayGridRef} role="group" aria-label={monthTitle} className={styles.appDateTimePickerDayGrid}>
        {buildCalendarDays(visibleMonth).map((day) => {
          const dateKey = toLocalDateKey(day);
          const isOutsideRange = isDateKeyOutsideRange(dateKey, min, max);
          const isSelected = dateKey === selectedDateKey;
          return (
            <button
              key={dateKey}
              type="button"
              data-date-key={dateKey}
              tabIndex={dateKey === tabbableDateKey ? 0 : -1}
              aria-label={formatFullDateLabel(day)}
              aria-pressed={isSelected}
              aria-current={dateKey === initialState.todayKey ? "date" : undefined}
              aria-disabled={isOutsideRange ? true : undefined}
              onClick={() => selectDay(day)}
              onKeyDown={(event) => moveDayFocus(event, day)}
              className={joinClassNames(
                styles.appDateTimePickerDay,
                !isSameCalendarMonth(day, visibleMonth) && styles.appDateTimePickerDayOtherMonth,
                dateKey === initialState.todayKey && styles.appDateTimePickerDayToday,
                isSelected && styles.appDateTimePickerDaySelected,
                isOutsideRange && styles.appDateTimePickerDayUnavailable,
              )}
            >
              {day.day}
            </button>
          );
        })}
      </div>
      <div className={styles.appDateTimePickerTimeRow}>
        <div className={styles.appDateTimePickerTimeField}>
          <label htmlFor={hourSelectId} className={styles.appDateTimePickerTimeLabel}>
            Hour
          </label>
          <select
            id={hourSelectId}
            value={hour}
            onChange={(event) => setHour(Number(event.target.value))}
            className={styles.appDateTimePickerTimeSelect}
          >
            {HOUR_OPTIONS.map((hourOption) => (
              <option key={hourOption} value={hourOption}>
                {formatTimePart(hourOption)}
              </option>
            ))}
          </select>
        </div>
        <span aria-hidden="true" className={styles.appDateTimePickerTimeSeparator}>
          :
        </span>
        <div className={styles.appDateTimePickerTimeField}>
          <label htmlFor={minuteSelectId} className={styles.appDateTimePickerTimeLabel}>
            Minute
          </label>
          <select
            id={minuteSelectId}
            value={minute}
            onChange={(event) => setMinute(Number(event.target.value))}
            className={styles.appDateTimePickerTimeSelect}
          >
            {MINUTE_OPTIONS.map((minuteOption) => (
              <option key={minuteOption} value={minuteOption}>
                {formatTimePart(minuteOption)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className={styles.appDateTimePickerActions}>
        <AppButton variant="secondary" onClick={onDismiss} className={styles.appDateTimePickerCancelAction}>
          Cancel
        </AppButton>
        <AppButton disabled={selectedDate === null} onClick={commit} className={styles.appDateTimePickerDoneAction}>
          Done
        </AppButton>
      </div>
    </div>
  );
}
