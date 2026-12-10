import {
  EMPTY_CLOSE_DOWNTIME_FORM_VALUES,
  type CloseDowntimeFieldErrors,
  type CloseDowntimeFormValues,
} from "@/domain/closeDowntimeValidation";

export type CloseDowntimeActionState = {
  values: CloseDowntimeFormValues;
  fieldErrors: CloseDowntimeFieldErrors;
  formError: string | null;
};

export const INITIAL_CLOSE_DOWNTIME_ACTION_STATE: CloseDowntimeActionState = {
  values: EMPTY_CLOSE_DOWNTIME_FORM_VALUES,
  fieldErrors: {},
  formError: null,
};
