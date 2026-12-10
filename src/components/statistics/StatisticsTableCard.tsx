import type { DowntimeSummaryTotals } from "@/domain/downtimeSummary";
import { calculateSummaryBarPercent } from "@/domain/downtimeSummary";
import { formatDowntimeDuration } from "@/domain/downtimeDuration";
import { AppCard } from "@/components/ui/AppCard";
import { formatStatisticsShare, type StatisticsGroup } from "./statisticsGroups";
import styles from "./StatisticsTableCard.module.css";

type StatisticsTableCardProps = {
  groups: StatisticsGroup[];
  totals: DowntimeSummaryTotals;
};

export function StatisticsTableCard({ groups, totals }: StatisticsTableCardProps) {
  const headingId = "summary-table-heading";
  const totalShare = formatStatisticsShare(calculateSummaryBarPercent(totals.minutes, totals.minutes));

  return (
    <AppCard aria-labelledby={headingId} className={styles.statisticsTableCardPanel}>
      <header className={styles.statisticsTableCardHeader}>
        <h2 id={headingId} className={styles.statisticsTableCardHeading}>
          Table
        </h2>
        <p className={styles.statisticsTableCardCaption}>Share = part of the total downtime</p>
      </header>
      <div className={styles.statisticsTableCardGrid}>
        {groups.map((group) => (
          <div key={group.id} className={styles.statisticsTableCardScroller}>
            <table className={styles.statisticsTableCardTable}>
              <caption className={styles.statisticsTableCardTableCaption}>{group.title}</caption>
              <thead>
                <tr className={styles.statisticsTableCardHeadRow}>
                  <th scope="col" className={styles.statisticsTableCardNameHeading}>
                    {group.itemHeading}
                  </th>
                  <th scope="col" className={styles.statisticsTableCardNumberHeading}>
                    Count
                  </th>
                  <th scope="col" className={styles.statisticsTableCardNumberHeading}>
                    Total time
                  </th>
                  <th scope="col" className={styles.statisticsTableCardNumberHeading}>
                    Share
                  </th>
                </tr>
              </thead>
              <tbody>
                {group.rows.map((row) => (
                  <tr key={row.id} className={styles.statisticsTableCardBodyRow}>
                    <th scope="row" className={styles.statisticsTableCardRowName}>
                      {row.label}
                    </th>
                    <td className={styles.statisticsTableCardNumberCell}>{row.count}</td>
                    <td className={styles.statisticsTableCardNumberCell}>{formatDowntimeDuration(row.minutes)}</td>
                    <td className={styles.statisticsTableCardNumberCell}>{formatStatisticsShare(row.sharePercent)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className={styles.statisticsTableCardTotalRow}>
                  <th scope="row" className={styles.statisticsTableCardTotalName}>
                    Total
                  </th>
                  <td className={styles.statisticsTableCardTotalCell}>{totals.count}</td>
                  <td className={styles.statisticsTableCardTotalCell}>{formatDowntimeDuration(totals.minutes)}</td>
                  <td className={styles.statisticsTableCardTotalCell}>{totalShare}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        ))}
      </div>
    </AppCard>
  );
}
