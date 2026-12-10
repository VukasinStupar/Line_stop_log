import { z } from "zod";
import { DOWNTIME_CAUSES, DOWNTIME_LINES, type Downtime, type DowntimeCause, type DowntimeLine } from "./downtime";
import { MAX_DOWNTIME_DURATION_DAYS, MAX_DOWNTIME_DURATION_MS } from "./downtimeDuration";

export const DOWNTIME_COMMENT_MAX_LENGTH = 500;

export const DOWNTIME_FORM_FIELDS = ["line", "startDate", "endDate", "cause", "comment"] as const;

export type DowntimeFormField = (typeof DOWNTIME_FORM_FIELDS)[number];

export type DowntimeFormValues = Record<DowntimeFormField, string>;

export type DowntimeFieldErrors = Partial<Record<DowntimeFormField, string>>;

export type ValidDowntimeInput = {
  line: DowntimeLine;
  startDate: string;
  endDate: string | null;
  cause: DowntimeCause;
  comment: string;
};

export type DowntimeValidationResult =
  | { success: true; input: ValidDowntimeInput }
  | { success: false; fieldErrors: DowntimeFieldErrors };

export const EMPTY_DOWNTIME_FORM_VALUES: DowntimeFormValues = {
  line: "",
  startDate: "",
  endDate: "",
  cause: "",
  comment: "",
};

export const DOWNTIME_VALIDATION_MESSAGES = {
  lineRequired: "Select a line",
  startDateRequired: "Start date is required",
  startDateInvalid: "Enter a valid start date",
  startDateInFuture: "Start date cannot be in the future",
  endDateRequired: "End date is required",
  endDateInvalid: "Enter a valid end date",
  endDateInFuture: "End date cannot be in the future",
  endDateNotAfterStart: "End date must be after the start date",
  endDateTooLate: `End date can be at most ${MAX_DOWNTIME_DURATION_DAYS} days after the start date`,
  causeRequired: "Select a cause",
  commentRequired: "Comment is required",
  commentTooLong: `Comment cannot be longer than ${DOWNTIME_COMMENT_MAX_LENGTH} characters`,
} as const;

const messages = DOWNTIME_VALIDATION_MESSAGES;

export function isUtcIsoDate(value: string): boolean {
  const timestamp = Date.parse(value);
  return !Number.isNaN(timestamp) && new Date(timestamp).toISOString() === value;
}

function isEmpty(value: string): boolean {
  return value === "";
}

function emptyToNull(value: string): string | null {
  return isEmpty(value) ? null : value;
}

function createDowntimeFormSchema(nowMs: number) {
  const isNotInFuture = (value: string) => Date.parse(value) <= nowMs;
  return z
    .object({
      line: z.coerce
        .number({ error: messages.lineRequired })
        .pipe(z.literal(DOWNTIME_LINES, { error: messages.lineRequired })),
      startDate: z
        .string({ error: messages.startDateRequired })
        .min(1, { error: messages.startDateRequired, abort: true })
        .refine(isUtcIsoDate, { error: messages.startDateInvalid, abort: true })
        .refine(isNotInFuture, { error: messages.startDateInFuture }),
      endDate: z
        .string({ error: messages.endDateInvalid })
        .refine((value) => isEmpty(value) || isUtcIsoDate(value), { error: messages.endDateInvalid, abort: true })
        .refine((value) => isEmpty(value) || isNotInFuture(value), { error: messages.endDateInFuture })
        .transform(emptyToNull),
      cause: z.enum(DOWNTIME_CAUSES, { error: messages.causeRequired }),
      comment: z
        .string({ error: messages.commentRequired })
        .trim()
        .min(1, { error: messages.commentRequired })
        .max(DOWNTIME_COMMENT_MAX_LENGTH, { error: messages.commentTooLong }),
    })
    .superRefine(({ startDate, endDate }, context) => {
      const endDateRangeError = endDate === null ? null : findEndDateRangeError(startDate, endDate);
      if (endDateRangeError !== null) {
        context.addIssue({ code: "custom", path: ["endDate"], message: endDateRangeError });
      }
    });
}

export function findEndDateRangeError(startDate: string, endDate: string): string | null {
  const durationMs = Date.parse(endDate) - Date.parse(startDate);
  if (durationMs <= 0) {
    return messages.endDateNotAfterStart;
  }
  if (durationMs > MAX_DOWNTIME_DURATION_MS) {
    return messages.endDateTooLate;
  }
  return null;
}

const overlapDateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatOverlapDate(isoDate: string): string {
  return overlapDateFormatter.format(new Date(isoDate));
}

export function describeDowntimeOverlap(conflict: Pick<Downtime, "line" | "startDate" | "endDate">): string {
  const start = formatOverlapDate(conflict.startDate);
  if (conflict.endDate === null) {
    return `Line ${conflict.line} has a pending downtime since ${start}; close it first`;
  }
  return `Line ${conflict.line} already has a downtime from ${start} to ${formatOverlapDate(conflict.endDate)}`;
}

function isDowntimeFormField(value: unknown): value is DowntimeFormField {
  return DOWNTIME_FORM_FIELDS.some((field) => field === value);
}

function toFirstErrorPerField(issues: readonly z.core.$ZodIssue[]): DowntimeFieldErrors {
  const fieldErrors: DowntimeFieldErrors = {};
  for (const issue of issues) {
    const [field] = issue.path;
    if (isDowntimeFormField(field) && fieldErrors[field] === undefined) {
      fieldErrors[field] = issue.message;
    }
  }
  return fieldErrors;
}

export function parseDowntimeForm(values: DowntimeFormValues, now: Date = new Date()): DowntimeValidationResult {
  const result = createDowntimeFormSchema(now.getTime()).safeParse(values);
  if (result.success) {
    return { success: true, input: result.data };
  }
  return { success: false, fieldErrors: toFirstErrorPerField(result.error.issues) };
}

export function validateDowntimeForm(values: DowntimeFormValues, now: Date = new Date()): DowntimeFieldErrors {
  const result = parseDowntimeForm(values, now);
  return result.success ? {} : result.fieldErrors;
}
