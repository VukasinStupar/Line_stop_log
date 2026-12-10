import { DOWNTIME_VALIDATION_MESSAGES, findEndDateRangeError, isUtcIsoDate } from "./downtimeValidation";

export type CloseDowntimeFormValues = { endDate: string };

export type CloseDowntimeFieldErrors = Partial<Record<keyof CloseDowntimeFormValues, string>>;

export type CloseDowntimeValidationResult =
  | { success: true; endDate: string }
  | { success: false; fieldErrors: CloseDowntimeFieldErrors };

export const EMPTY_CLOSE_DOWNTIME_FORM_VALUES: CloseDowntimeFormValues = { endDate: "" };

export const DOWNTIME_CLOSE_MESSAGES = {
  notFound: "This downtime does not exist",
  alreadyClosed: "This downtime is already closed",
} as const;

export type CloseDowntimeInput = { endDate?: unknown };

function findValidCloseEndDateError(endDate: string, startDate: string, nowMs: number): string | null {
  if (Date.parse(endDate) > nowMs) {
    return DOWNTIME_VALIDATION_MESSAGES.endDateInFuture;
  }
  return findEndDateRangeError(startDate, endDate);
}

function toCloseFailure(message: string): CloseDowntimeValidationResult {
  return { success: false, fieldErrors: { endDate: message } };
}

export function parseCloseDowntimeForm(
  values: CloseDowntimeInput,
  startDate: string,
  now: Date = new Date(),
): CloseDowntimeValidationResult {
  const { endDate } = values;
  if (endDate === undefined || endDate === null || endDate === "") {
    return toCloseFailure(DOWNTIME_VALIDATION_MESSAGES.endDateRequired);
  }
  if (typeof endDate !== "string" || !isUtcIsoDate(endDate)) {
    return toCloseFailure(DOWNTIME_VALIDATION_MESSAGES.endDateInvalid);
  }
  const endDateError = findValidCloseEndDateError(endDate, startDate, now.getTime());
  return endDateError === null ? { success: true, endDate } : toCloseFailure(endDateError);
}

export function validateCloseDowntimeForm(
  values: CloseDowntimeFormValues,
  startDate: string,
  now: Date = new Date(),
): CloseDowntimeFieldErrors {
  const result = parseCloseDowntimeForm(values, startDate, now);
  return result.success ? {} : result.fieldErrors;
}
