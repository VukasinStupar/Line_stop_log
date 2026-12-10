import styles from "./CloseDowntimeLoading.module.css";

export function CloseDowntimeLoading() {
  return (
    <div role="status" className={styles.closeDowntimeLoadingPanel}>
      <span aria-hidden="true" className={styles.closeDowntimeLoadingSpinner} />
      <p className={styles.closeDowntimeLoadingText}>Loading downtime...</p>
    </div>
  );
}
