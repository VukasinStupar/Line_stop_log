export type FormFieldErrors<Field extends string> = Partial<Record<Field, string>>;

export function pickFieldErrors<Field extends string>(
  errors: FormFieldErrors<Field>,
  fields: ReadonlySet<Field>,
): FormFieldErrors<Field> {
  const pickedErrors: FormFieldErrors<Field> = {};
  for (const field of fields) {
    const message = errors[field];
    if (message !== undefined) {
      pickedErrors[field] = message;
    }
  }
  return pickedErrors;
}

export function removeFieldError<Field extends string>(
  errors: FormFieldErrors<Field>,
  field: Field,
): FormFieldErrors<Field> {
  const remainingErrors = { ...errors };
  delete remainingErrors[field];
  return remainingErrors;
}

export function focusFirstInvalidField<Field extends string>(
  fields: readonly Field[],
  errors: FormFieldErrors<Field>,
  getFieldId: (field: Field) => string,
): boolean {
  const firstInvalidField = fields.find((field) => errors[field] !== undefined);
  if (firstInvalidField === undefined) {
    return false;
  }
  document.getElementById(getFieldId(firstInvalidField))?.focus();
  return true;
}
