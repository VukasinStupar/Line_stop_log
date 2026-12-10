import { useId, type InputHTMLAttributes } from "react";
import { joinClassNames } from "./joinClassNames";
import styles from "./AppTextInput.module.css";

type AppTextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  controlClassName?: string;
  testId?: string;
};

export function AppTextInput({ label, className, controlClassName, id, testId, ...inputProps }: AppTextInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <div className={joinClassNames(styles.appTextInputWrapper, className)}>
      <label htmlFor={inputId} className={styles.appTextInputFieldLabel}>
        {label}
      </label>
      <input
        id={inputId}
        data-testid={testId}
        type="text"
        className={joinClassNames(styles.appTextInputBox, controlClassName)}
        {...inputProps}
      />
    </div>
  );
}
