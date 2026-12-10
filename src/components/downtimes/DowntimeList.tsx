import { getDowntimesNewestFirst } from "@/server/downtimeService";
import { DowntimeCard } from "./DowntimeCard";
import styles from "./DowntimeList.module.css";

export async function DowntimeList() {
  const downtimes = await getDowntimesNewestFirst();

  if (downtimes.length === 0) {
    return <p className={styles.downtimeListEmptyMessage}>No downtimes recorded yet.</p>;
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
