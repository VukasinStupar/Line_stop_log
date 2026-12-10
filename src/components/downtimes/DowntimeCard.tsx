import Link from "next/link";
import { DOWNTIME_CAUSE_LABELS, PENDING_DOWNTIME_LABEL, type Downtime } from "@/domain/downtime";
import { calculateDowntimeDurationMinutes, formatDowntimeDuration } from "@/domain/downtimeDuration";
import { AppCard } from "@/components/ui/AppCard";
import { joinClassNames } from "@/components/ui/joinClassNames";
import { formatDowntimeDate } from "./formatDowntimeDate";
import styles from "./DowntimeCard.module.css";

type DowntimeCardProps = {
  downtime: Downtime;
};

function getCloseDowntimeHref(downtimeId: number): string {
  return `/downtimes/${downtimeId}/close`;
}

export function DowntimeCard({ downtime }: DowntimeCardProps) {
  const durationMinutes = calculateDowntimeDurationMinutes(downtime);
  const isPending = downtime.endDate === null;
  const cardClassName = joinClassNames(
    styles.downtimeCardTile,
    isPending ? styles.downtimeCardTilePending : styles.downtimeCardTileClosed,
  );

  const card = (
    <AppCard className={cardClassName}>
      <header className={styles.downtimeCardTop}>
        <h2 className={styles.downtimeCardLineHeading}>Line {downtime.line}</h2>
        {isPending && <span className={styles.downtimeCardPendingBadge}>{PENDING_DOWNTIME_LABEL}</span>}
      </header>
      <p className={styles.downtimeCardCauseText}>{DOWNTIME_CAUSE_LABELS[downtime.cause]}</p>
      <dl className={styles.downtimeCardFacts}>
        <div className={styles.downtimeCardFactRow}>
          <dt className={styles.downtimeCardFactName}>Start</dt>
          <dd className={styles.downtimeCardFactValue}>
            <time dateTime={downtime.startDate}>{formatDowntimeDate(downtime.startDate)}</time>
          </dd>
        </div>
        <div className={styles.downtimeCardFactRow}>
          <dt className={styles.downtimeCardFactName}>End</dt>
          <dd className={isPending ? styles.downtimeCardFactValuePending : styles.downtimeCardFactValue}>
            {downtime.endDate === null ? (
              PENDING_DOWNTIME_LABEL
            ) : (
              <time dateTime={downtime.endDate}>{formatDowntimeDate(downtime.endDate)}</time>
            )}
          </dd>
        </div>
        <div className={styles.downtimeCardDurationRow}>
          <dt className={styles.downtimeCardDurationName}>Duration</dt>
          <dd className={isPending ? styles.downtimeCardDurationPending : styles.downtimeCardDurationAmount}>
            {durationMinutes === null ? PENDING_DOWNTIME_LABEL : formatDowntimeDuration(durationMinutes)}
          </dd>
        </div>
      </dl>
      {downtime.comment && <p className={styles.downtimeCardCommentText}>{downtime.comment}</p>}
      {isPending && (
        <p className={styles.downtimeCardCloseCallToAction}>
          Close downtime <span aria-hidden="true">&rarr;</span>
        </p>
      )}
    </AppCard>
  );

  if (!isPending) {
    return card;
  }

  return (
    <Link href={getCloseDowntimeHref(downtime.id)} className={styles.downtimeCardPendingLink}>
      {card}
    </Link>
  );
}
