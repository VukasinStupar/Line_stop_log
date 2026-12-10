import type { ButtonHTMLAttributes } from "react";
import { joinClassNames } from "./joinClassNames";
import styles from "./AppButton.module.css";

type AppButtonVariant = "primary" | "secondary";

type AppButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: AppButtonVariant;
};

export function AppButton({ className, type = "button", variant = "primary", ...buttonProps }: AppButtonProps) {
  return (
    <button
      type={type}
      className={joinClassNames(styles.appButton, variant === "secondary" && styles.appButtonSecondary, className)}
      {...buttonProps}
    />
  );
}
