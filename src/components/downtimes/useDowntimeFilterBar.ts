import { useRouter } from "next/navigation";
import { useState, useTransition, type ChangeEvent, type FormEvent } from "react";
import {
  DOWNTIME_LINE_FILTER_ALL,
  DOWNTIME_LIST_FILTER_FIELDS,
  EMPTY_DOWNTIME_LIST_FILTER_VALUES,
  validateDowntimeListFilters,
  type DowntimeListFilterErrors,
  type DowntimeListFilterField,
  type DowntimeListFilterValues,
} from "@/domain/downtimeListFilters";
import {
  convertLocalDateTimeToEndOfMinuteUtcIso,
  convertLocalDateTimeToUtcIso,
  convertUtcIsoToLocalDateTime,
} from "./downtimeFormDates";
import { focusFirstInvalidField, pickFieldErrors, removeFieldError } from "./formFieldErrors";

const DOWNTIME_LIST_PATH = "/";

type FilterControlElement = HTMLInputElement | HTMLSelectElement;

function getDowntimeFilterFieldId(field: DowntimeListFilterField): string {
  return `downtime-filter-${field}`;
}

function toFilterInputValues(
  appliedValues: DowntimeListFilterValues,
  appliedErrors: DowntimeListFilterErrors,
): DowntimeListFilterValues {
  const keepsAppliedLine = appliedValues.line !== "" && appliedErrors.line === undefined;
  return {
    line: keepsAppliedLine ? appliedValues.line : DOWNTIME_LINE_FILTER_ALL,
    from: appliedErrors.from === undefined ? convertUtcIsoToLocalDateTime(appliedValues.from) : "",
    to: appliedErrors.to === undefined ? convertUtcIsoToLocalDateTime(appliedValues.to) : "",
  };
}

function toAppliedFilterValues(inputValues: DowntimeListFilterValues): DowntimeListFilterValues {
  return {
    line: inputValues.line,
    from: convertLocalDateTimeToUtcIso(inputValues.from),
    to: convertLocalDateTimeToEndOfMinuteUtcIso(inputValues.to),
  };
}

function validateFilterInputValues(inputValues: DowntimeListFilterValues): DowntimeListFilterErrors {
  return validateDowntimeListFilters(toAppliedFilterValues(inputValues));
}

function buildDowntimeListHref(values: DowntimeListFilterValues): string {
  const searchParams = new URLSearchParams();
  for (const field of DOWNTIME_LIST_FILTER_FIELDS) {
    const value = values[field];
    if (value !== "" && value !== DOWNTIME_LINE_FILTER_ALL) {
      searchParams.set(field, value);
    }
  }
  const query = searchParams.toString();
  return query === "" ? DOWNTIME_LIST_PATH : `${DOWNTIME_LIST_PATH}?${query}`;
}

export function useDowntimeFilterBar(appliedValues: DowntimeListFilterValues, appliedErrors: DowntimeListFilterErrors) {
  const router = useRouter();
  const [isApplying, startApplying] = useTransition();
  const [inputValues, setInputValues] = useState(() => toFilterInputValues(appliedValues, appliedErrors));
  const [touchedFields, setTouchedFields] = useState<ReadonlySet<DowntimeListFilterField>>(new Set());
  const [clientFieldErrors, setClientFieldErrors] = useState<DowntimeListFilterErrors>({});
  const [urlFieldErrors, setUrlFieldErrors] = useState<DowntimeListFilterErrors>(appliedErrors);

  const fieldErrors: DowntimeListFilterErrors = { ...urlFieldErrors, ...clientFieldErrors };

  function changeField(field: DowntimeListFilterField, value: string) {
    const nextInputValues = { ...inputValues, [field]: value };
    setInputValues(nextInputValues);
    setUrlFieldErrors((errors) => removeFieldError(errors, field));
    setClientFieldErrors(pickFieldErrors(validateFilterInputValues(nextInputValues), touchedFields));
  }

  function blurField(field: DowntimeListFilterField) {
    const nextTouchedFields = new Set(touchedFields).add(field);
    setTouchedFields(nextTouchedFields);
    setClientFieldErrors(pickFieldErrors(validateFilterInputValues(inputValues), nextTouchedFields));
  }

  function getFieldProps(field: DowntimeListFilterField) {
    return {
      id: getDowntimeFilterFieldId(field),
      value: inputValues[field],
      errorMessage: fieldErrors[field],
      onChange: (event: ChangeEvent<FilterControlElement>) => changeField(field, event.target.value),
      onBlur: () => blurField(field),
    };
  }

  function navigateTo(href: string) {
    startApplying(() => router.push(href, { scroll: false }));
  }

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const filterValues = toAppliedFilterValues(inputValues);
    const errors = validateDowntimeListFilters(filterValues);
    setTouchedFields(new Set(DOWNTIME_LIST_FILTER_FIELDS));
    setUrlFieldErrors({});
    setClientFieldErrors(errors);
    if (focusFirstInvalidField(DOWNTIME_LIST_FILTER_FIELDS, errors, getDowntimeFilterFieldId)) {
      return;
    }
    navigateTo(buildDowntimeListHref(filterValues));
  }

  function clear() {
    setInputValues(toFilterInputValues(EMPTY_DOWNTIME_LIST_FILTER_VALUES, {}));
    setTouchedFields(new Set());
    setClientFieldErrors({});
    setUrlFieldErrors({});
    navigateTo(DOWNTIME_LIST_PATH);
  }

  return { isApplying, getFieldProps, apply, clear };
}
