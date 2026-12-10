import type { SelectHTMLAttributes } from "react";
import { joinClassNames } from "./joinClassNames";
import { useAppFieldDescription } from "./useAppFieldDescription";
import styles from "./AppSelect.module.css";

export type AppSelectOption = {
  value: string;
  label: string;
};

type AppSelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> & {
  label: string;
  options: readonly AppSelectOption[];
  placeholder?: string;
  controlClassName?: string;
  testId?: string;
  hint?: string;
  errorMessage?: string;
};

export function AppSelect({
  label,
  options,
  placeholder,
  className,
  controlClassName,
  id,
  testId,
  hint,
  errorMessage,
  ...selectProps
}: AppSelectProps) {
  const { controlId, hintId, errorId, hasError, controlAccessibilityProps } = useAppFieldDescription({
    id,
    hint,
    errorMessage,
  });
  return (
    <div className={joinClassNames(styles.appSelectWrapper, className)}>
      <label htmlFor={controlId} className={styles.appSelectFieldLabel}>
        {label}
      </label>
      <span className={styles.appSelectInputFrame}>
        <select
          id={controlId}
          data-testid={testId}
          className={joinClassNames(styles.appSelectInput, hasError && styles.appSelectInputInvalid, controlClassName)}
          {...controlAccessibilityProps}
          {...selectProps}
        >
          {placeholder !== undefined && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </span>
      {hint && (
        <p id={hintId} className={styles.appSelectFieldHint}>
          {hint}
        </p>
      )}
      {hasError && (
        <p id={errorId} className={styles.appSelectFieldError}>
          {errorMessage}
        </p>
      )}
    </div>
  );
}
