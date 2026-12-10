import { startTransition, useActionState, useState, type ChangeEvent, type FormEvent } from "react";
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

const CLOSE_DOWNTIME_END_DATE_FIELD_ID = "close-downtime-endDate";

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
  const [isEndDateTouched, setIsEndDateTouched] = useState(false);
  const [clientFieldErrors, setClientFieldErrors] = useState<CloseDowntimeFieldErrors>({});
  const [dateLimits, setDateLimits] = useState<CloseDowntimeDateLimits>();

  const fieldErrors: CloseDowntimeFieldErrors = { ...clientFieldErrors, ...serverFieldErrors };

  function validateInputValues(values: CloseDowntimeFormValues): CloseDowntimeFieldErrors {
    return validateCloseDowntimeForm(toSubmittedCloseValues(values), startDate);
  }

  function changeEndDate(event: ChangeEvent<HTMLInputElement>) {
    const nextInputValues = { endDate: event.target.value };
    setInputValues(nextInputValues);
    setServerFieldErrors({});
    setClientFieldErrors(isEndDateTouched ? validateInputValues(nextInputValues) : {});
  }

  function blurEndDate() {
    setIsEndDateTouched(true);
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
    setIsEndDateTouched(true);
    setClientFieldErrors(errors);
    if (errors.endDate !== undefined) {
      document.getElementById(CLOSE_DOWNTIME_END_DATE_FIELD_ID)?.focus();
      return;
    }
    setServerFieldErrors({});
    startTransition(() => dispatchCloseDowntime(toCloseDowntimeFormData(downtimeId, submittedValues)));
  }

  return {
    formError: isSaving ? null : actionState.formError,
    isSaving,
    endDateFieldProps: {
      id: CLOSE_DOWNTIME_END_DATE_FIELD_ID,
      value: inputValues.endDate,
      errorMessage: fieldErrors.endDate,
      min: dateLimits?.earliest,
      max: dateLimits?.latest,
      onChange: changeEndDate,
      onBlur: blurEndDate,
      onFocus: refreshDateLimits,
    },
    submit,
  };
}
