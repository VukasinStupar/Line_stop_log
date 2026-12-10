import type { TextareaHTMLAttributes } from "react";
import { joinClassNames } from "./joinClassNames";
import { useAppFieldDescription } from "./useAppFieldDescription";
import styles from "./AppTextarea.module.css";

type AppTextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  controlClassName?: string;
  hint?: string;
  hintClassName?: string;
  errorMessage?: string;
};

export function AppTextarea({
  label,
  className,
  controlClassName,
  id,
  hint,
  hintClassName,
  errorMessage,
  ...textareaProps
}: AppTextareaProps) {
  const { controlId, hintId, errorId, hasError, controlAccessibilityProps } = useAppFieldDescription({
    id,
    hint,
    errorMessage,
  });
  return (
    <div className={joinClassNames(styles.appTextareaField, className)}>
      <label htmlFor={controlId} className={styles.appTextareaLabel}>
        {label}
      </label>
      <textarea
        id={controlId}
        className={joinClassNames(
          styles.appTextareaControl,
          hasError && styles.appTextareaControlInvalid,
          controlClassName,
        )}
        {...controlAccessibilityProps}
        {...textareaProps}
      />
      {hint && (
        <p id={hintId} className={joinClassNames(styles.appTextareaHint, hintClassName)}>
          {hint}
        </p>
      )}
      {hasError && (
        <p id={errorId} className={styles.appTextareaErrorMessage}>
          {errorMessage}
        </p>
      )}
    </div>
  );
}
