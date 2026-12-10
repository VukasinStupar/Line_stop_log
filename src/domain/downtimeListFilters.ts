import { isDowntimeLine, type DowntimeLine } from "./downtime";
import { isUtcIsoDate } from "./downtimeValidation";

export const DOWNTIME_LIST_FILTER_FIELDS = ["line", "from", "to"] as const;

export type DowntimeListFilterField = (typeof DOWNTIME_LIST_FILTER_FIELDS)[number];

export type DowntimeListFilterValues = Record<DowntimeListFilterField, string>;

export type DowntimeListFilterErrors = Partial<Record<DowntimeListFilterField, string>>;

export type DowntimeListFilterCriteria = {
  line?: DowntimeLine;
  from?: string;
  to?: string;
};

export type DowntimeListFilterResult =
  | { success: true; values: DowntimeListFilterValues; criteria: DowntimeListFilterCriteria }
  | { success: false; values: DowntimeListFilterValues; fieldErrors: DowntimeListFilterErrors };

export type DowntimeSearchParams = Record<string, string | string[] | undefined>;

export const DOWNTIME_LINE_FILTER_ALL = "all";

export const EMPTY_DOWNTIME_LIST_FILTER_VALUES: DowntimeListFilterValues = { line: "", from: "", to: "" };

export const DOWNTIME_LIST_FILTER_MESSAGES = {
  lineInvalid: "Select a valid line",
  fromInvalid: "Enter a valid From date",
  toInvalid: "Enter a valid To date",
  fromAfterTo: "From cannot be after To",
} as const;

function readFirstSearchParam(value: string | string[] | undefined): string {
  const first = Array.isArray(value) ? value[0] : value;
  return first?.trim() ?? "";
}

export function readDowntimeListFilterValues(searchParams: DowntimeSearchParams): DowntimeListFilterValues {
  return {
    line: readFirstSearchParam(searchParams.line),
    from: readFirstSearchParam(searchParams.from),
    to: readFirstSearchParam(searchParams.to),
  };
}

function parseLineFilter(value: string): DowntimeLine | undefined | null {
  if (value === "" || value === DOWNTIME_LINE_FILTER_ALL) {
    return undefined;
  }
  const line = /^\d+$/.test(value) ? Number(value) : Number.NaN;
  return isDowntimeLine(line) ? line : null;
}

function parseDateFilter(value: string): string | undefined | null {
  if (value === "") {
    return undefined;
  }
  return isUtcIsoDate(value) ? value : null;
}

export function parseDowntimeListFilters(values: DowntimeListFilterValues): DowntimeListFilterResult {
  const messages = DOWNTIME_LIST_FILTER_MESSAGES;
  const line = parseLineFilter(values.line);
  const from = parseDateFilter(values.from);
  const to = parseDateFilter(values.to);
  const fieldErrors: DowntimeListFilterErrors = {};
  if (line === null) {
    fieldErrors.line = messages.lineInvalid;
  }
  if (from === null) {
    fieldErrors.from = messages.fromInvalid;
  }
  if (to === null) {
    fieldErrors.to = messages.toInvalid;
  }
  if (typeof from === "string" && typeof to === "string" && Date.parse(from) > Date.parse(to)) {
    fieldErrors.from = messages.fromAfterTo;
  }
  if (line === null || from === null || to === null || fieldErrors.from !== undefined) {
    return { success: false, values, fieldErrors };
  }
  return { success: true, values, criteria: { line, from, to } };
}

export function parseDowntimeSearchParams(searchParams: DowntimeSearchParams): DowntimeListFilterResult {
  return parseDowntimeListFilters(readDowntimeListFilterValues(searchParams));
}

export function validateDowntimeListFilters(values: DowntimeListFilterValues): DowntimeListFilterErrors {
  const result = parseDowntimeListFilters(values);
  return result.success ? {} : result.fieldErrors;
}
