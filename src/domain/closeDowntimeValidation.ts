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

function findCloseEndDateError(endDate: string, startDate: string, nowMs: number): string | null {
  const messages = DOWNTIME_VALIDATION_MESSAGES;
  if (endDate === "") {
    return messages.endDateRequired;
  }
  if (!isUtcIsoDate(endDate)) {
    return messages.endDateInvalid;
  }
  if (Date.parse(endDate) > nowMs) {
    return messages.endDateInFuture;
  }
  return findEndDateRangeError(startDate, endDate);
}

export function parseCloseDowntimeForm(
  values: CloseDowntimeFormValues,
  startDate: string,
  now: Date = new Date(),
): CloseDowntimeValidationResult {
  const endDateError = findCloseEndDateError(values.endDate, startDate, now.getTime());
  if (endDateError !== null) {
    return { success: false, fieldErrors: { endDate: endDateError } };
  }
  return { success: true, endDate: values.endDate };
}

export function validateCloseDowntimeForm(
  values: CloseDowntimeFormValues,
  startDate: string,
  now: Date = new Date(),
): CloseDowntimeFieldErrors {
  const result = parseCloseDowntimeForm(values, startDate, now);
  return result.success ? {} : result.fieldErrors;
}
