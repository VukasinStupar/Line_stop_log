import { formatDowntimeDuration } from "@/domain/downtimeDuration";
import { AppCard } from "@/components/ui/AppCard";
import { formatStatisticsDowntimeCount, type StatisticsGroup } from "./statisticsGroups";
import styles from "./StatisticsBreakdownCard.module.css";

type StatisticsBreakdownCardProps = {
  group: StatisticsGroup;
};

export function StatisticsBreakdownCard({ group }: StatisticsBreakdownCardProps) {
  const headingId = `summary-per-${group.id}-heading`;

  return (
    <AppCard aria-labelledby={headingId} className={styles.statisticsBreakdownCardPanel}>
      <header className={styles.statisticsBreakdownCardHeader}>
        <h2 id={headingId} className={styles.statisticsBreakdownCardHeading}>
          {group.title}
        </h2>
        <p className={styles.statisticsBreakdownCardCaption}>Largest total time first</p>
      </header>
      <ol className={styles.statisticsBreakdownCardList}>
        {group.rows.map((row) => (
          <li key={row.id} className={styles.statisticsBreakdownCardItem}>
            <div className={styles.statisticsBreakdownCardItemText}>
              <span className={styles.statisticsBreakdownCardItemLabel}>{row.label}</span>
              <span className={styles.statisticsBreakdownCardItemCount}>{formatStatisticsDowntimeCount(row.count)}</span>
              <span className={styles.statisticsBreakdownCardItemTime}>{formatDowntimeDuration(row.minutes)}</span>
            </div>
            <span aria-hidden="true" className={styles.statisticsBreakdownCardTrack}>
              <span className={styles.statisticsBreakdownCardFill} style={{ width: `${row.barPercent}%` }} />
            </span>
          </li>
        ))}
      </ol>
    </AppCard>
  );
}
