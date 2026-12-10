import Link from "next/link";
import type { ComponentProps } from "react";
import { joinClassNames } from "./joinClassNames";
import styles from "./AppLinkButton.module.css";

type AppLinkButtonVariant = "primary" | "secondary";

type AppLinkButtonProps = ComponentProps<typeof Link> & {
  variant?: AppLinkButtonVariant;
};

const LINK_BUTTON_VARIANT_CLASS_NAMES: Record<AppLinkButtonVariant, string> = {
  primary: styles.appLinkButtonPrimaryVariant,
  secondary: styles.appLinkButtonSecondaryVariant,
};

export function AppLinkButton({ className, variant = "primary", ...linkProps }: AppLinkButtonProps) {
  return (
    <Link
      className={joinClassNames(styles.appLinkButtonControl, LINK_BUTTON_VARIANT_CLASS_NAMES[variant], className)}
      {...linkProps}
    />
  );
}
