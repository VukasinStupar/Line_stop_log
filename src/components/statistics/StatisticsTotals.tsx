import type { DowntimeSummaryTotals } from "@/domain/downtimeSummary";
import { formatDowntimeDuration } from "@/domain/downtimeDuration";
import { AppCard } from "@/components/ui/AppCard";
import styles from "./StatisticsTotals.module.css";

type StatisticsTotalsProps = {
  totals: DowntimeSummaryTotals;
};

export function StatisticsTotals({ totals }: StatisticsTotalsProps) {
  return (
    <section aria-label="Totals" className={styles.statisticsTotalsSection}>
      <AppCard className={styles.statisticsTotalsCountTile}>
        <h2 className={styles.statisticsTotalsCountLabel}>Downtimes</h2>
        <p className={styles.statisticsTotalsCountValue}>{totals.count}</p>
      </AppCard>
      <AppCard className={styles.statisticsTotalsTimeTile}>
        <h2 className={styles.statisticsTotalsTimeLabel}>Total downtime</h2>
        <p className={styles.statisticsTotalsTimeValue}>{formatDowntimeDuration(totals.minutes)}</p>
      </AppCard>
    </section>
  );
}
