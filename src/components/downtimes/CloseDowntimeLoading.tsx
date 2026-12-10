import styles from "./CloseDowntimeLoading.module.css";

export function CloseDowntimeLoading() {
  return (
    <p role="status" className={styles.closeDowntimeLoadingMessage}>
      Loading downtime...
    </p>
  );
}
