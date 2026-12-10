import styles from "./StatisticsLoading.module.css";

const PLACEHOLDER_PANEL_KEYS = ["line", "cause"] as const;

export function StatisticsLoading() {
  return (
    <div role="status" className={styles.statisticsLoadingRegion}>
      <p className={styles.statisticsLoadingText}>Loading statistics...</p>
      <div aria-hidden="true" className={styles.statisticsLoadingTotalsRow}>
        <span className={styles.statisticsLoadingTile} />
        <span className={styles.statisticsLoadingTile} />
      </div>
      <div aria-hidden="true" className={styles.statisticsLoadingPanelGrid}>
        {PLACEHOLDER_PANEL_KEYS.map((panelKey) => (
          <div key={panelKey} className={styles.statisticsLoadingPanel}>
            <span className={styles.statisticsLoadingLineShort} />
            <span className={styles.statisticsLoadingLineFull} />
            <span className={styles.statisticsLoadingLineWide} />
            <span className={styles.statisticsLoadingLineFull} />
          </div>
        ))}
      </div>
    </div>
  );
}
