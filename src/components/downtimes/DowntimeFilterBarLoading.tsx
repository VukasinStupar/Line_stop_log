import styles from "./DowntimeFilterBarLoading.module.css";

export function DowntimeFilterBarLoading() {
  return (
    <div role="status" className={styles.downtimeFilterBarLoadingPanel}>
      <span aria-hidden="true" className={styles.downtimeFilterBarLoadingSpinner} />
      <p className={styles.downtimeFilterBarLoadingText}>Loading filters...</p>
    </div>
  );
}
