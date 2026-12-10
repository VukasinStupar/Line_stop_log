import type { DowntimeListFilterCriteria } from "@/domain/downtimeListFilters";
import { getDowntimesNewestFirst } from "@/server/downtimeService";
import { DowntimeCard } from "./DowntimeCard";
import styles from "./DowntimeList.module.css";

type DowntimeListProps = {
  criteria?: DowntimeListFilterCriteria;
};

const NO_DOWNTIMES_MESSAGE = "No downtimes recorded yet.";
const NO_DOWNTIMES_HINT = "Use New downtime at the top of the page to record the first line stop.";
const NO_MATCHING_DOWNTIMES_MESSAGE = "No downtimes match the filters.";
const NO_MATCHING_DOWNTIMES_HINT = "Try another line or a wider time range, or clear the filters.";

function hasActiveFilters(criteria: DowntimeListFilterCriteria): boolean {
  return Object.values(criteria).some((value) => value !== undefined);
}

function formatDowntimeCount(count: number): string {
  return count === 1 ? "1 downtime" : `${count} downtimes`;
}

export async function DowntimeList({ criteria = {} }: DowntimeListProps) {
  const downtimes = await getDowntimesNewestFirst(criteria);
  const isFiltered = hasActiveFilters(criteria);

  if (downtimes.length === 0) {
    return (
      <section role="status" className={styles.downtimeListEmptyState}>
        <p className={styles.downtimeListEmptyTitle}>
          {isFiltered ? NO_MATCHING_DOWNTIMES_MESSAGE : NO_DOWNTIMES_MESSAGE}
        </p>
        <p className={styles.downtimeListEmptyHint}>{isFiltered ? NO_MATCHING_DOWNTIMES_HINT : NO_DOWNTIMES_HINT}</p>
      </section>
    );
  }

  return (
    <section aria-label="Downtimes" className={styles.downtimeListSection}>
      <p className={styles.downtimeListCount}>
        {formatDowntimeCount(downtimes.length)}
        {isFiltered && " match the filters"}
      </p>
      <ul className={styles.downtimeListGrid}>
        {downtimes.map((downtime) => (
          <li key={downtime.id} className={styles.downtimeListGridItem}>
            <DowntimeCard downtime={downtime} />
          </li>
        ))}
      </ul>
    </section>
  );
}
