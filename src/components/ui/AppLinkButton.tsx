import Link from "next/link";
import type { ComponentProps } from "react";
import { joinClassNames } from "./joinClassNames";
import styles from "./AppLinkButton.module.css";

type AppLinkButtonVariant = "primary" | "secondary";

type AppLinkButtonProps = ComponentProps<typeof Link> & {
  variant?: AppLinkButtonVariant;
};

const VARIANT_CLASS_NAMES: Record<AppLinkButtonVariant, string> = {
  primary: styles.appLinkButtonPrimary,
  secondary: styles.appLinkButtonSecondary,
};

export function AppLinkButton({ className, variant = "primary", ...linkProps }: AppLinkButtonProps) {
  return <Link className={joinClassNames(styles.appLinkButton, VARIANT_CLASS_NAMES[variant], className)} {...linkProps} />;
}
