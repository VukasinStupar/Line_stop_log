import { DOWNTIME_CAUSE_LABELS, PENDING_DOWNTIME_LABEL, type Downtime } from "@/domain/downtime";
import { calculateDowntimeDurationMinutes, formatDowntimeDuration } from "@/domain/downtimeDuration";
import { AppCard } from "@/components/ui/AppCard";
import { formatDowntimeDate } from "./formatDowntimeDate";
import styles from "./DowntimeCard.module.css";

type DowntimeCardProps = {
  downtime: Downtime;
};

export function DowntimeCard({ downtime }: DowntimeCardProps) {
  const durationMinutes = calculateDowntimeDurationMinutes(downtime);
  const isOngoing = downtime.endDate === null;
  const cardClassName = isOngoing ? `${styles.downtimeCard} ${styles.downtimeCardOngoing}` : styles.downtimeCard;

  return (
    <AppCard className={cardClassName}>
      <header className={styles.downtimeCardHeader}>
        <h2 className={styles.downtimeCardTitle}>Line {downtime.line}</h2>
        {isOngoing && <span className={styles.downtimeCardOngoingBadge}>{PENDING_DOWNTIME_LABEL}</span>}
      </header>
      <p className={styles.downtimeCardCause}>{DOWNTIME_CAUSE_LABELS[downtime.cause]}</p>
      <dl className={styles.downtimeCardDetails}>
        <div className={styles.downtimeCardDetail}>
          <dt className={styles.downtimeCardDetailTerm}>Start</dt>
          <dd className={styles.downtimeCardDetailValue}>
            <time dateTime={downtime.startDate}>{formatDowntimeDate(downtime.startDate)}</time>
          </dd>
        </div>
        <div className={styles.downtimeCardDetail}>
          <dt className={styles.downtimeCardDetailTerm}>End</dt>
          <dd className={styles.downtimeCardDetailValue}>
            {downtime.endDate === null ? (
              PENDING_DOWNTIME_LABEL
            ) : (
              <time dateTime={downtime.endDate}>{formatDowntimeDate(downtime.endDate)}</time>
            )}
          </dd>
        </div>
        <div className={styles.downtimeCardDetail}>
          <dt className={styles.downtimeCardDetailTerm}>Duration</dt>
          <dd className={styles.downtimeCardDurationValue}>
            {durationMinutes === null ? PENDING_DOWNTIME_LABEL : formatDowntimeDuration(durationMinutes)}
          </dd>
        </div>
      </dl>
      {downtime.comment && <p className={styles.downtimeCardComment}>{downtime.comment}</p>}
    </AppCard>
  );
}
