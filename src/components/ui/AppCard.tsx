import type { HTMLAttributes } from "react";
import styles from "./AppCard.module.css";

type AppCardProps = HTMLAttributes<HTMLElement>;

export function AppCard({ className, ...cardProps }: AppCardProps) {
  return (
    <article
      className={className ? `${styles.appCard} ${className}` : styles.appCard}
      {...cardProps}
    />
  );
}
