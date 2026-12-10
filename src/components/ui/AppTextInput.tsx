import { useId, type InputHTMLAttributes } from "react";
import styles from "./AppTextInput.module.css";

type AppTextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  controlClassName?: string;
};

export function AppTextInput({ label, className, controlClassName, id, ...inputProps }: AppTextInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <div className={className ? `${styles.appTextInputField} ${className}` : styles.appTextInputField}>
      <label htmlFor={inputId} className={styles.appTextInputLabel}>
        {label}
      </label>
      <input
        id={inputId}
        type="text"
        className={controlClassName ? `${styles.appTextInputControl} ${controlClassName}` : styles.appTextInputControl}
        {...inputProps}
      />
    </div>
  );
}
