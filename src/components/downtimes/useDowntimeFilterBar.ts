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
import { useFormFieldIds } from "./useFormFieldIds";

export type DowntimeFilterTargetPath = "/" | "/summary";

const DOWNTIME_FILTER_TEST_ID_PREFIX = "downtime-filter";

type DowntimeFilterDateField = Extract<DowntimeListFilterField, "from" | "to">;

function toFilterInputValues(
  appliedValues: DowntimeListFilterValues,
  appliedErrors: DowntimeListFilterErrors,
): DowntimeListFilterValues {
  const keepsAppliedLine = appliedValues.line !== "" && appliedErrors.line === undefined;
  const from = appliedErrors.from === undefined ? convertUtcIsoToLocalDateTime(appliedValues.from) : "";
  const keepsAppliedTo = from !== "" && appliedErrors.to === undefined;
  return {
    line: keepsAppliedLine ? appliedValues.line : DOWNTIME_LINE_FILTER_ALL,
    from,
    to: keepsAppliedTo ? convertUtcIsoToLocalDateTime(appliedValues.to) : "",
  };
}

function toVisibleUrlFieldErrors(
  inputValues: DowntimeListFilterValues,
  appliedErrors: DowntimeListFilterErrors,
): DowntimeListFilterErrors {
  return inputValues.from === "" ? removeFieldError(appliedErrors, "to") : appliedErrors;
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

function buildDowntimeFilterHref(targetPath: DowntimeFilterTargetPath, values: DowntimeListFilterValues): string {
  const searchParams = new URLSearchParams();
  for (const field of DOWNTIME_LIST_FILTER_FIELDS) {
    const value = values[field];
    if (value !== "" && value !== DOWNTIME_LINE_FILTER_ALL) {
      searchParams.set(field, value);
    }
  }
  const query = searchParams.toString();
  return query === "" ? targetPath : `${targetPath}?${query}`;
}

export function useDowntimeFilterBar(
  targetPath: DowntimeFilterTargetPath,
  appliedValues: DowntimeListFilterValues,
  appliedErrors: DowntimeListFilterErrors,
) {
  const router = useRouter();
  const { getFieldId, getFieldTestId } = useFormFieldIds<DowntimeListFilterField>(DOWNTIME_FILTER_TEST_ID_PREFIX);
  const [isApplying, startApplying] = useTransition();
  const [initialInputValues] = useState(() => toFilterInputValues(appliedValues, appliedErrors));
  const [inputValues, setInputValues] = useState(initialInputValues);
  const [touchedFields, setTouchedFields] = useState<ReadonlySet<DowntimeListFilterField>>(new Set());
  const [clientFieldErrors, setClientFieldErrors] = useState<DowntimeListFilterErrors>({});
  const [urlFieldErrors, setUrlFieldErrors] = useState<DowntimeListFilterErrors>(() =>
    toVisibleUrlFieldErrors(initialInputValues, appliedErrors),
  );

  const fieldErrors: DowntimeListFilterErrors = { ...urlFieldErrors, ...clientFieldErrors };

  function changeField(
    field: DowntimeListFilterField,
    value: string,
    validatedFields: ReadonlySet<DowntimeListFilterField> = touchedFields,
  ) {
    const clearsFrom = field === "from" && value === "";
    const changedInputValues = { ...inputValues, [field]: value };
    const nextInputValues = clearsFrom ? { ...changedInputValues, to: "" } : changedInputValues;
    setInputValues(nextInputValues);
    setUrlFieldErrors((errors) => toVisibleUrlFieldErrors(nextInputValues, removeFieldError(errors, field)));
    setClientFieldErrors(pickFieldErrors(validateFilterInputValues(nextInputValues), validatedFields));
  }

  function pickDateField(field: DowntimeFilterDateField, value: string) {
    const nextTouchedFields = new Set(touchedFields).add(field);
    setTouchedFields(nextTouchedFields);
    changeField(field, value, nextTouchedFields);
  }

  function blurField(field: DowntimeListFilterField) {
    const nextTouchedFields = new Set(touchedFields).add(field);
    setTouchedFields(nextTouchedFields);
    setClientFieldErrors(pickFieldErrors(validateFilterInputValues(inputValues), nextTouchedFields));
  }

  function getLineFieldProps() {
    return {
      id: getFieldId("line"),
      testId: getFieldTestId("line"),
      value: inputValues.line,
      errorMessage: fieldErrors.line,
      onChange: (event: ChangeEvent<HTMLSelectElement>) => changeField("line", event.target.value),
      onBlur: () => blurField("line"),
    };
  }

  function getDateFieldProps(field: DowntimeFilterDateField) {
    return {
      id: getFieldId(field),
      testId: getFieldTestId(field),
      value: inputValues[field],
      errorMessage: fieldErrors[field],
      onValueChange: (value: string) => pickDateField(field, value),
      onPickerDismiss: () => blurField(field),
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
    if (focusFirstInvalidField(DOWNTIME_LIST_FILTER_FIELDS, errors, getFieldId)) {
      return;
    }
    navigateTo(buildDowntimeFilterHref(targetPath, filterValues));
  }

  function clear() {
    setInputValues(toFilterInputValues(EMPTY_DOWNTIME_LIST_FILTER_VALUES, {}));
    setTouchedFields(new Set());
    setClientFieldErrors({});
    setUrlFieldErrors({});
    navigateTo(targetPath);
  }

  return {
    isApplying,
    isToEnabled: inputValues.from !== "",
    earliestSelectableTo: inputValues.from,
    getLineFieldProps,
    getDateFieldProps,
    apply,
    clear,
  };
}
