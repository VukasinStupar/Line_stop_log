import styles from "./DowntimeFilterBarLoading.module.css";

export function DowntimeFilterBarLoading() {
  return (
    <p role="status" className={styles.downtimeFilterBarLoadingMessage}>
      Loading filters...
    </p>
  );
}
