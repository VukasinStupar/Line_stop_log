import type { ButtonHTMLAttributes } from "react";
import { joinClassNames } from "./joinClassNames";
import styles from "./AppButton.module.css";

type AppButtonVariant = "primary" | "secondary";

type AppButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: AppButtonVariant;
};

const BUTTON_VARIANT_CLASS_NAMES: Record<AppButtonVariant, string> = {
  primary: styles.appButtonPrimaryVariant,
  secondary: styles.appButtonSecondaryVariant,
};

export function AppButton({ className, type = "button", variant = "primary", ...buttonProps }: AppButtonProps) {
  return (
    <button
      type={type}
      className={joinClassNames(styles.appButtonControl, BUTTON_VARIANT_CLASS_NAMES[variant], className)}
      {...buttonProps}
    />
  );
}
