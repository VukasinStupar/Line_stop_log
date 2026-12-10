import { EMPTY_DOWNTIME_FORM_VALUES, type DowntimeFieldErrors, type DowntimeFormValues } from "@/domain/downtimeValidation";

export type CreateDowntimeActionState = {
  values: DowntimeFormValues;
  fieldErrors: DowntimeFieldErrors;
  formError: string | null;
};

export const INITIAL_CREATE_DOWNTIME_ACTION_STATE: CreateDowntimeActionState = {
  values: EMPTY_DOWNTIME_FORM_VALUES,
  fieldErrors: {},
  formError: null,
};
