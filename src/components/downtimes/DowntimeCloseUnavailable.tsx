import { AppCard } from "@/components/ui/AppCard";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import styles from "./DowntimeCloseUnavailable.module.css";

type DowntimeCloseUnavailableProps = {
  message: string;
};

export function DowntimeCloseUnavailable({ message }: DowntimeCloseUnavailableProps) {
  return (
    <AppCard role="status" className={styles.downtimeCloseUnavailable}>
      <p className={styles.downtimeCloseUnavailableMessage}>{message}.</p>
      <AppLinkButton href="/" className={styles.downtimeCloseUnavailableBackLink}>
        Back to downtimes
      </AppLinkButton>
    </AppCard>
  );
}
