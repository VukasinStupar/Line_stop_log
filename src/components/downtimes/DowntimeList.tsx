import type { DowntimeListFilterCriteria } from "@/domain/downtimeListFilters";
import { getDowntimesNewestFirst } from "@/server/downtimeService";
import { DowntimeCard } from "./DowntimeCard";
import styles from "./DowntimeList.module.css";

type DowntimeListProps = {
  criteria?: DowntimeListFilterCriteria;
};

const NO_DOWNTIMES_MESSAGE = "No downtimes recorded yet.";
const NO_MATCHING_DOWNTIMES_MESSAGE = "No downtimes match the filters.";

function hasActiveFilters(criteria: DowntimeListFilterCriteria): boolean {
  return Object.values(criteria).some((value) => value !== undefined);
}

export async function DowntimeList({ criteria = {} }: DowntimeListProps) {
  const downtimes = await getDowntimesNewestFirst(criteria);

  if (downtimes.length === 0) {
    return (
      <p className={styles.downtimeListEmptyMessage}>
        {hasActiveFilters(criteria) ? NO_MATCHING_DOWNTIMES_MESSAGE : NO_DOWNTIMES_MESSAGE}
      </p>
    );
  }

  return (
    <ul className={styles.downtimeList}>
      {downtimes.map((downtime) => (
        <li key={downtime.id} className={styles.downtimeListItem}>
          <DowntimeCard downtime={downtime} />
        </li>
      ))}
    </ul>
  );
}
