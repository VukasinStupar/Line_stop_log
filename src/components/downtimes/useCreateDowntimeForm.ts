import { startTransition, useActionState, useState, type ChangeEvent, type FormEvent } from "react";
import {
  DOWNTIME_FORM_FIELDS,
  EMPTY_DOWNTIME_FORM_VALUES,
  validateDowntimeForm,
  type DowntimeFieldErrors,
  type DowntimeFormField,
  type DowntimeFormValues,
} from "@/domain/downtimeValidation";
import { createDowntimeAction } from "@/server/createDowntimeAction";
import {
  INITIAL_CREATE_DOWNTIME_ACTION_STATE,
  type CreateDowntimeActionState,
} from "@/server/createDowntimeActionState";
import { convertLocalDateTimeToUtcIso, formatLocalDateTimeInputValue } from "./downtimeFormDates";
import { focusFirstInvalidField, pickFieldErrors, removeFieldError } from "./formFieldErrors";
import { useFormFieldIds } from "./useFormFieldIds";

const CREATE_DOWNTIME_TEST_ID_PREFIX = "create-downtime";

type FormControlElement = HTMLSelectElement | HTMLTextAreaElement;

type DowntimeDateField = Extract<DowntimeFormField, "startDate" | "endDate">;

function toSubmittedDowntimeValues(inputValues: DowntimeFormValues): DowntimeFormValues {
  return {
    ...inputValues,
    startDate: convertLocalDateTimeToUtcIso(inputValues.startDate),
    endDate: convertLocalDateTimeToUtcIso(inputValues.endDate),
  };
}

function validateDowntimeInputValues(inputValues: DowntimeFormValues): DowntimeFieldErrors {
  return validateDowntimeForm(toSubmittedDowntimeValues(inputValues));
}

function toDowntimeFormData(values: DowntimeFormValues): FormData {
  const formData = new FormData();
  for (const field of DOWNTIME_FORM_FIELDS) {
    formData.set(field, values[field]);
  }
  return formData;
}

export function useCreateDowntimeForm() {
  const { getFieldId, getFieldTestId } = useFormFieldIds<DowntimeFormField>(CREATE_DOWNTIME_TEST_ID_PREFIX);
  const [serverFieldErrors, setServerFieldErrors] = useState<DowntimeFieldErrors>({});
  const [actionState, dispatchCreateDowntime, isSaving] = useActionState(
    async (previousState: CreateDowntimeActionState, formData: FormData) => {
      const nextState = await createDowntimeAction(previousState, formData);
      setServerFieldErrors(nextState.fieldErrors);
      return nextState;
    },
    INITIAL_CREATE_DOWNTIME_ACTION_STATE,
  );
  const [inputValues, setInputValues] = useState<DowntimeFormValues>(EMPTY_DOWNTIME_FORM_VALUES);
  const [touchedFields, setTouchedFields] = useState<ReadonlySet<DowntimeFormField>>(new Set());
  const [clientFieldErrors, setClientFieldErrors] = useState<DowntimeFieldErrors>({});
  const [latestSelectableDateTime, setLatestSelectableDateTime] = useState<string>();

  const fieldErrors: DowntimeFieldErrors = { ...clientFieldErrors, ...serverFieldErrors };

  function changeField(field: DowntimeFormField, value: string, validatedFields: ReadonlySet<DowntimeFormField> = touchedFields) {
    const clearsStartDate = field === "startDate" && value === "";
    const changedInputValues = { ...inputValues, [field]: value };
    const nextInputValues = clearsStartDate ? { ...changedInputValues, endDate: "" } : changedInputValues;
    setInputValues(nextInputValues);
    setServerFieldErrors((errors) => {
      const remainingErrors = removeFieldError(errors, field);
      return clearsStartDate ? removeFieldError(remainingErrors, "endDate") : remainingErrors;
    });
    setClientFieldErrors(pickFieldErrors(validateDowntimeInputValues(nextInputValues), validatedFields));
  }

  function pickDateField(field: DowntimeDateField, value: string) {
    const nextTouchedFields = new Set(touchedFields).add(field);
    setTouchedFields(nextTouchedFields);
    changeField(field, value, nextTouchedFields);
  }

  function blurField(field: DowntimeFormField) {
    const nextTouchedFields = new Set(touchedFields).add(field);
    setTouchedFields(nextTouchedFields);
    setClientFieldErrors(pickFieldErrors(validateDowntimeInputValues(inputValues), nextTouchedFields));
  }

  function refreshLatestSelectableDateTime() {
    setLatestSelectableDateTime(formatLocalDateTimeInputValue(new Date()));
  }

  function getFieldProps(field: DowntimeFormField) {
    return {
      id: getFieldId(field),
      testId: getFieldTestId(field),
      value: inputValues[field],
      errorMessage: fieldErrors[field],
      onChange: (event: ChangeEvent<FormControlElement>) => changeField(field, event.target.value),
      onBlur: () => blurField(field),
    };
  }

  function getDateFieldProps(field: DowntimeDateField) {
    return {
      id: getFieldId(field),
      testId: getFieldTestId(field),
      value: inputValues[field],
      errorMessage: fieldErrors[field],
      onValueChange: (value: string) => pickDateField(field, value),
      onPickerOpen: refreshLatestSelectableDateTime,
      onPickerDismiss: () => blurField(field),
    };
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submittedValues = toSubmittedDowntimeValues(inputValues);
    const errors = validateDowntimeForm(submittedValues);
    setTouchedFields(new Set(DOWNTIME_FORM_FIELDS));
    setClientFieldErrors(errors);
    if (focusFirstInvalidField(DOWNTIME_FORM_FIELDS, errors, getFieldId)) {
      return;
    }
    setServerFieldErrors({});
    startTransition(() => dispatchCreateDowntime(toDowntimeFormData(submittedValues)));
  }

  return {
    commentLength: inputValues.comment.length,
    selectedCause: inputValues.cause,
    isEndDateEnabled: inputValues.startDate !== "",
    earliestSelectableEndDateTime: inputValues.startDate,
    formError: isSaving ? null : actionState.formError,
    isSaving,
    latestSelectableDateTime,
    getFieldProps,
    getDateFieldProps,
    submit,
  };
}
