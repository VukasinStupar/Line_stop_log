import type { ButtonHTMLAttributes } from "react";
import styles from "./AppButton.module.css";

type AppButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export function AppButton({ className, type = "button", ...buttonProps }: AppButtonProps) {
  return (
    <button
      type={type}
      className={className ? `${styles.appButton} ${className}` : styles.appButton}
      {...buttonProps}
    />
  );
}
