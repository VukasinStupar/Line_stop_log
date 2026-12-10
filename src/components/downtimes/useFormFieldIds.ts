import { useId } from "react";

export type FormFieldIds<Field extends string> = {
  getFieldId: (field: Field) => string;
  getFieldTestId: (field: Field) => string;
};

export function useFormFieldIds<Field extends string>(testIdPrefix: string): FormFieldIds<Field> {
  const instanceId = useId();

  function getFieldTestId(field: Field): string {
    return `${testIdPrefix}-${field}`;
  }

  function getFieldId(field: Field): string {
    return `${instanceId}${getFieldTestId(field)}`;
  }

  return { getFieldId, getFieldTestId };
}
