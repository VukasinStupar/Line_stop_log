import type { DowntimeListFilterCriteria } from "@/domain/downtimeListFilters";
import { getDowntimeSummary } from "@/server/downtimeService";
import { StatisticsBreakdownCard } from "./StatisticsBreakdownCard";
import { StatisticsChartCard } from "./StatisticsChartCard";
import { StatisticsTableCard } from "./StatisticsTableCard";
import { StatisticsTotals } from "./StatisticsTotals";
import { buildStatisticsGroups } from "./statisticsGroups";
import styles from "./StatisticsContent.module.css";

type StatisticsContentProps = {
  criteria: DowntimeListFilterCriteria;
};

const NO_DOWNTIMES_MESSAGE = "No downtimes recorded yet.";
const NO_DOWNTIMES_HINT = "Statistics appear here as soon as the first line stop is recorded.";
const NO_MATCHING_DOWNTIMES_MESSAGE = "No downtimes match the filters.";
const NO_MATCHING_DOWNTIMES_HINT = "Try another line or a wider time range, or clear the filters.";

function hasStatisticsFilters(criteria: DowntimeListFilterCriteria): boolean {
  return Object.values(criteria).some((value) => value !== undefined);
}

export async function StatisticsContent({ criteria }: StatisticsContentProps) {
  const summary = await getDowntimeSummary(criteria);
  const isFiltered = hasStatisticsFilters(criteria);

  if (summary.totals.count === 0) {
    return (
      <section role="status" className={styles.statisticsContentEmptyState}>
        <p className={styles.statisticsContentEmptyTitle}>
          {isFiltered ? NO_MATCHING_DOWNTIMES_MESSAGE : NO_DOWNTIMES_MESSAGE}
        </p>
        <p className={styles.statisticsContentEmptyHint}>{isFiltered ? NO_MATCHING_DOWNTIMES_HINT : NO_DOWNTIMES_HINT}</p>
      </section>
    );
  }

  const groups = buildStatisticsGroups(summary);

  return (
    <div className={styles.statisticsContentLayout}>
      <StatisticsTotals totals={summary.totals} />
      <div className={styles.statisticsContentBreakdownGrid}>
        {groups.map((group) => (
          <StatisticsBreakdownCard key={group.id} group={group} />
        ))}
      </div>
      <StatisticsTableCard groups={groups} totals={summary.totals} />
      <StatisticsChartCard groups={groups} />
    </div>
  );
}
