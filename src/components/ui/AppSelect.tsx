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
    <div className={joinClassNames(styles.appSelectField, className)}>
      <label htmlFor={controlId} className={styles.appSelectLabel}>
        {label}
      </label>
      <select
        id={controlId}
        className={joinClassNames(styles.appSelectControl, hasError && styles.appSelectControlInvalid, controlClassName)}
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
      {hint && (
        <p id={hintId} className={styles.appSelectHint}>
          {hint}
        </p>
      )}
      {hasError && (
        <p id={errorId} className={styles.appSelectErrorMessage}>
          {errorMessage}
        </p>
      )}
    </div>
  );
}
