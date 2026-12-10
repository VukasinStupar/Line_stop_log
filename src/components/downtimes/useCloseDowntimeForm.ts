import { startTransition, useActionState, useState, type FormEvent } from "react";
import {
  EMPTY_CLOSE_DOWNTIME_FORM_VALUES,
  validateCloseDowntimeForm,
  type CloseDowntimeFieldErrors,
  type CloseDowntimeFormValues,
} from "@/domain/closeDowntimeValidation";
import { closeDowntimeAction } from "@/server/closeDowntimeAction";
import {
  INITIAL_CLOSE_DOWNTIME_ACTION_STATE,
  type CloseDowntimeActionState,
} from "@/server/closeDowntimeActionState";
import { convertLocalDateTimeToUtcIso, formatLocalDateTimeInputValue } from "./downtimeFormDates";
import { useFormFieldIds } from "./useFormFieldIds";

const CLOSE_DOWNTIME_TEST_ID_PREFIX = "close-downtime";

type CloseDowntimeDateLimits = {
  earliest: string;
  latest: string;
};

function toSubmittedCloseValues(inputValues: CloseDowntimeFormValues): CloseDowntimeFormValues {
  return { endDate: convertLocalDateTimeToUtcIso(inputValues.endDate) };
}

function toCloseDowntimeFormData(downtimeId: number, values: CloseDowntimeFormValues): FormData {
  const formData = new FormData();
  formData.set("id", String(downtimeId));
  formData.set("endDate", values.endDate);
  return formData;
}

export function useCloseDowntimeForm(downtimeId: number, startDate: string) {
  const { getFieldId, getFieldTestId } = useFormFieldIds<keyof CloseDowntimeFormValues>(CLOSE_DOWNTIME_TEST_ID_PREFIX);
  const [serverFieldErrors, setServerFieldErrors] = useState<CloseDowntimeFieldErrors>({});
  const [actionState, dispatchCloseDowntime, isSaving] = useActionState(
    async (previousState: CloseDowntimeActionState, formData: FormData) => {
      const nextState = await closeDowntimeAction(previousState, formData);
      setServerFieldErrors(nextState.fieldErrors);
      return nextState;
    },
    INITIAL_CLOSE_DOWNTIME_ACTION_STATE,
  );
  const [inputValues, setInputValues] = useState<CloseDowntimeFormValues>(EMPTY_CLOSE_DOWNTIME_FORM_VALUES);
  const [clientFieldErrors, setClientFieldErrors] = useState<CloseDowntimeFieldErrors>({});
  const [dateLimits, setDateLimits] = useState<CloseDowntimeDateLimits>();

  const fieldErrors: CloseDowntimeFieldErrors = { ...clientFieldErrors, ...serverFieldErrors };

  function validateInputValues(values: CloseDowntimeFormValues): CloseDowntimeFieldErrors {
    return validateCloseDowntimeForm(toSubmittedCloseValues(values), startDate);
  }

  function pickEndDate(endDate: string) {
    const nextInputValues = { endDate };
    setInputValues(nextInputValues);
    setServerFieldErrors({});
    setClientFieldErrors(validateInputValues(nextInputValues));
  }

  function blurEndDate() {
    setClientFieldErrors(validateInputValues(inputValues));
  }

  function refreshDateLimits() {
    setDateLimits({
      earliest: formatLocalDateTimeInputValue(new Date(startDate)),
      latest: formatLocalDateTimeInputValue(new Date()),
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submittedValues = toSubmittedCloseValues(inputValues);
    const errors = validateCloseDowntimeForm(submittedValues, startDate);
    setClientFieldErrors(errors);
    if (errors.endDate !== undefined) {
      document.getElementById(getFieldId("endDate"))?.focus();
      return;
    }
    setServerFieldErrors({});
    startTransition(() => dispatchCloseDowntime(toCloseDowntimeFormData(downtimeId, submittedValues)));
  }

  return {
    formError: isSaving ? null : actionState.formError,
    isSaving,
    endDateFieldProps: {
      id: getFieldId("endDate"),
      testId: getFieldTestId("endDate"),
      value: inputValues.endDate,
      errorMessage: fieldErrors.endDate,
      min: dateLimits?.earliest,
      max: dateLimits?.latest,
      onValueChange: pickEndDate,
      onPickerOpen: refreshDateLimits,
      onPickerDismiss: blurEndDate,
    },
    submit,
  };
}
