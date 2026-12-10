import type { TextareaHTMLAttributes } from "react";
import { joinClassNames } from "./joinClassNames";
import { useAppFieldDescription } from "./useAppFieldDescription";
import styles from "./AppTextarea.module.css";

type AppTextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  controlClassName?: string;
  testId?: string;
  hint?: string;
  hintClassName?: string;
  errorMessage?: string;
};

export function AppTextarea({
  label,
  className,
  controlClassName,
  id,
  testId,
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
    <div className={joinClassNames(styles.appTextareaWrapper, className)}>
      <label htmlFor={controlId} className={styles.appTextareaFieldLabel}>
        {label}
      </label>
      <textarea
        id={controlId}
        data-testid={testId}
        className={joinClassNames(
          styles.appTextareaBox,
          hasError && styles.appTextareaBoxInvalid,
          controlClassName,
        )}
        {...controlAccessibilityProps}
        {...textareaProps}
      />
      {hint && (
        <p id={hintId} className={joinClassNames(styles.appTextareaFieldHint, hintClassName)}>
          {hint}
        </p>
      )}
      {hasError && (
        <p id={errorId} className={styles.appTextareaFieldError}>
          {errorMessage}
        </p>
      )}
    </div>
  );
}
