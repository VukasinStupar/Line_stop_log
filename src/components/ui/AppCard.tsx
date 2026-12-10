import type { HTMLAttributes } from "react";
import { joinClassNames } from "./joinClassNames";
import styles from "./AppCard.module.css";

type AppCardProps = HTMLAttributes<HTMLElement>;

export function AppCard({ className, ...cardProps }: AppCardProps) {
  return <article className={joinClassNames(styles.appCardSurface, className)} {...cardProps} />;
}
