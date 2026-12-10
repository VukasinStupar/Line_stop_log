import type { InputHTMLAttributes } from "react";
import { joinClassNames } from "./joinClassNames";
import { useAppFieldDescription } from "./useAppFieldDescription";
import styles from "./AppDateTimeInput.module.css";

type AppDateTimeInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  controlClassName?: string;
  hint?: string;
  errorMessage?: string;
};

export function AppDateTimeInput({
  label,
  className,
  controlClassName,
  id,
  hint,
  errorMessage,
  ...inputProps
}: AppDateTimeInputProps) {
  const { controlId, hintId, errorId, hasError, controlAccessibilityProps } = useAppFieldDescription({
    id,
    hint,
    errorMessage,
  });
  return (
    <div className={joinClassNames(styles.appDateTimeInputField, className)}>
      <label htmlFor={controlId} className={styles.appDateTimeInputLabel}>
        {label}
      </label>
      <input
        id={controlId}
        type="datetime-local"
        className={joinClassNames(
          styles.appDateTimeInputControl,
          hasError && styles.appDateTimeInputControlInvalid,
          controlClassName,
        )}
        {...controlAccessibilityProps}
        {...inputProps}
      />
      {hint && (
        <p id={hintId} className={styles.appDateTimeInputHint}>
          {hint}
        </p>
      )}
      {hasError && (
        <p id={errorId} className={styles.appDateTimeInputErrorMessage}>
          {errorMessage}
        </p>
      )}
    </div>
  );
}
