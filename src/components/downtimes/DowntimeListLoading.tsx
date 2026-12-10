import styles from "./DowntimeListLoading.module.css";

const PLACEHOLDER_CARD_KEYS = ["first", "second", "third"] as const;

export function DowntimeListLoading() {
  return (
    <div role="status" className={styles.downtimeListLoadingRegion}>
      <p className={styles.downtimeListLoadingText}>Loading downtimes...</p>
      <ul aria-hidden="true" className={styles.downtimeListLoadingGrid}>
        {PLACEHOLDER_CARD_KEYS.map((placeholderKey) => (
          <li key={placeholderKey} className={styles.downtimeListLoadingCard}>
            <span className={styles.downtimeListLoadingLineShort} />
            <span className={styles.downtimeListLoadingLineWide} />
            <span className={styles.downtimeListLoadingLineFull} />
            <span className={styles.downtimeListLoadingLineFull} />
          </li>
        ))}
      </ul>
    </div>
  );
}
