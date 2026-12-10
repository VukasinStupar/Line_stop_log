import { useId } from "react";

type AppFieldDescriptionOptions = {
  id?: string;
  hint?: string;
  errorMessage?: string;
};

type AppFieldDescription = {
  controlId: string;
  hintId: string;
  errorId: string;
  hasError: boolean;
  controlAccessibilityProps: {
    "aria-invalid": true | undefined;
    "aria-describedby": string | undefined;
  };
};

export function useAppFieldDescription({ id, hint, errorMessage }: AppFieldDescriptionOptions): AppFieldDescription {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const hintId = `${controlId}-hint`;
  const errorId = `${controlId}-error`;
  const hasError = Boolean(errorMessage);
  const describedByIds = [hint ? hintId : null, hasError ? errorId : null].filter((describedById) => describedById !== null);

  return {
    controlId,
    hintId,
    errorId,
    hasError,
    controlAccessibilityProps: {
      "aria-invalid": hasError ? true : undefined,
      "aria-describedby": describedByIds.length > 0 ? describedByIds.join(" ") : undefined,
    },
  };
}
