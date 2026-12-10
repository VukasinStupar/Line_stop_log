import { AppCard } from "@/components/ui/AppCard";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import styles from "./DowntimeCloseUnavailable.module.css";

type DowntimeCloseUnavailableProps = {
  message: string;
};

export function DowntimeCloseUnavailable({ message }: DowntimeCloseUnavailableProps) {
  return (
    <AppCard role="status" className={styles.downtimeCloseUnavailablePanel}>
      <p className={styles.downtimeCloseUnavailableText}>{message}.</p>
      <p className={styles.downtimeCloseUnavailableHint}>Only pending downtimes can be closed.</p>
      <AppLinkButton href="/" className={styles.downtimeCloseUnavailableBackAction}>
        Back to downtimes
      </AppLinkButton>
    </AppCard>
  );
}
