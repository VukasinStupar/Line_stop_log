import styles from "./DowntimeListLoading.module.css";

export function DowntimeListLoading() {
  return (
    <p role="status" className={styles.downtimeListLoadingMessage}>
      Loading downtimes...
    </p>
  );
}
