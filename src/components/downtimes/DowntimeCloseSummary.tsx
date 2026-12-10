import { DOWNTIME_CAUSE_LABELS, PENDING_DOWNTIME_LABEL, type Downtime } from "@/domain/downtime";
import { AppCard } from "@/components/ui/AppCard";
import { formatDowntimeDate } from "./formatDowntimeDate";
import styles from "./DowntimeCloseSummary.module.css";

type DowntimeCloseSummaryProps = {
  downtime: Downtime;
};

const MISSING_COMMENT_LABEL = "No comment";

export function DowntimeCloseSummary({ downtime }: DowntimeCloseSummaryProps) {
  const headingId = `close-downtime-${downtime.id}-summary-heading`;

  return (
    <AppCard aria-labelledby={headingId} className={styles.downtimeCloseSummaryPanel}>
      <header className={styles.downtimeCloseSummaryTop}>
        <h2 id={headingId} className={styles.downtimeCloseSummaryHeading}>
          Line {downtime.line}
        </h2>
        <span className={styles.downtimeCloseSummaryPendingBadge}>{PENDING_DOWNTIME_LABEL}</span>
      </header>
      <dl className={styles.downtimeCloseSummaryFacts}>
        <div className={styles.downtimeCloseSummaryStartFact}>
          <dt className={styles.downtimeCloseSummaryStartName}>Start</dt>
          <dd className={styles.downtimeCloseSummaryStartValue}>
            <time dateTime={downtime.startDate}>{formatDowntimeDate(downtime.startDate)}</time>
          </dd>
        </div>
        <div className={styles.downtimeCloseSummaryCauseFact}>
          <dt className={styles.downtimeCloseSummaryCauseName}>Cause</dt>
          <dd className={styles.downtimeCloseSummaryCauseValue}>{DOWNTIME_CAUSE_LABELS[downtime.cause]}</dd>
        </div>
        <div className={styles.downtimeCloseSummaryCommentFact}>
          <dt className={styles.downtimeCloseSummaryCommentName}>Comment</dt>
          <dd className={styles.downtimeCloseSummaryCommentValue}>{downtime.comment || MISSING_COMMENT_LABEL}</dd>
        </div>
      </dl>
    </AppCard>
  );
}
