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

type FormControlElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function getCreateDowntimeFieldId(field: DowntimeFormField): string {
  return `create-downtime-${field}`;
}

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

function pickFieldErrors(errors: DowntimeFieldErrors, fields: ReadonlySet<DowntimeFormField>): DowntimeFieldErrors {
  const pickedErrors: DowntimeFieldErrors = {};
  for (const field of fields) {
    const message = errors[field];
    if (message !== undefined) {
      pickedErrors[field] = message;
    }
  }
  return pickedErrors;
}

function removeFieldError(errors: DowntimeFieldErrors, field: DowntimeFormField): DowntimeFieldErrors {
  const remainingErrors = { ...errors };
  delete remainingErrors[field];
  return remainingErrors;
}

function toDowntimeFormData(values: DowntimeFormValues): FormData {
  const formData = new FormData();
  for (const field of DOWNTIME_FORM_FIELDS) {
    formData.set(field, values[field]);
  }
  return formData;
}

function focusFirstInvalidField(errors: DowntimeFieldErrors): boolean {
  const firstInvalidField = DOWNTIME_FORM_FIELDS.find((field) => errors[field] !== undefined);
  if (firstInvalidField === undefined) {
    return false;
  }
  document.getElementById(getCreateDowntimeFieldId(firstInvalidField))?.focus();
  return true;
}

export function useCreateDowntimeForm() {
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

  function changeField(field: DowntimeFormField, value: string) {
    const nextInputValues = { ...inputValues, [field]: value };
    setInputValues(nextInputValues);
    setServerFieldErrors((errors) => removeFieldError(errors, field));
    setClientFieldErrors(pickFieldErrors(validateDowntimeInputValues(nextInputValues), touchedFields));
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
      id: getCreateDowntimeFieldId(field),
      value: inputValues[field],
      errorMessage: fieldErrors[field],
      onChange: (event: ChangeEvent<FormControlElement>) => changeField(field, event.target.value),
      onBlur: () => blurField(field),
    };
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submittedValues = toSubmittedDowntimeValues(inputValues);
    const errors = validateDowntimeForm(submittedValues);
    setTouchedFields(new Set(DOWNTIME_FORM_FIELDS));
    setClientFieldErrors(errors);
    if (focusFirstInvalidField(errors)) {
      return;
    }
    setServerFieldErrors({});
    startTransition(() => dispatchCreateDowntime(toDowntimeFormData(submittedValues)));
  }

  return {
    commentLength: inputValues.comment.length,
    formError: isSaving ? null : actionState.formError,
    isSaving,
    latestSelectableDateTime,
    getFieldProps,
    refreshLatestSelectableDateTime,
    submit,
  };
}
