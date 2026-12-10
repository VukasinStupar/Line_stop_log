import { AppCard } from "@/components/ui/AppCard";
import { StatisticsColumnChart } from "./StatisticsColumnChart";
import type { StatisticsGroup } from "./statisticsGroups";
import styles from "./StatisticsChartCard.module.css";

type StatisticsChartCardProps = {
  groups: StatisticsGroup[];
};

export function StatisticsChartCard({ groups }: StatisticsChartCardProps) {
  const headingId = "summary-chart-heading";

  return (
    <AppCard aria-labelledby={headingId} className={styles.statisticsChartCardPanel}>
      <header className={styles.statisticsChartCardHeader}>
        <h2 id={headingId} className={styles.statisticsChartCardHeading}>
          Chart
        </h2>
        <p className={styles.statisticsChartCardCaption}>Column height relative to the largest total time</p>
      </header>
      <div className={styles.statisticsChartCardGrid}>
        {groups.map((group) => (
          <StatisticsColumnChart key={group.id} group={group} />
        ))}
      </div>
    </AppCard>
  );
}
