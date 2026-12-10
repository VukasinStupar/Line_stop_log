import { DOWNTIME_CAUSE_LABELS, type Downtime } from "@/domain/downtime";
import { AppCard } from "@/components/ui/AppCard";
import { formatDowntimeDate } from "./formatDowntimeDate";
import styles from "./DowntimeCloseSummary.module.css";

type DowntimeCloseSummaryProps = {
  downtime: Downtime;
};

const MISSING_COMMENT_LABEL = "No comment";

export function DowntimeCloseSummary({ downtime }: DowntimeCloseSummaryProps) {
  return (
    <AppCard aria-labelledby="downtime-close-summary-title" className={styles.downtimeCloseSummary}>
      <h2 id="downtime-close-summary-title" className={styles.downtimeCloseSummaryTitle}>
        Line {downtime.line}
      </h2>
      <dl className={styles.downtimeCloseSummaryDetails}>
        <div className={styles.downtimeCloseSummaryDetail}>
          <dt className={styles.downtimeCloseSummaryTerm}>Start</dt>
          <dd className={styles.downtimeCloseSummaryValue}>
            <time dateTime={downtime.startDate}>{formatDowntimeDate(downtime.startDate)}</time>
          </dd>
        </div>
        <div className={styles.downtimeCloseSummaryDetail}>
          <dt className={styles.downtimeCloseSummaryTerm}>Cause</dt>
          <dd className={styles.downtimeCloseSummaryValue}>{DOWNTIME_CAUSE_LABELS[downtime.cause]}</dd>
        </div>
        <div className={styles.downtimeCloseSummaryDetail}>
          <dt className={styles.downtimeCloseSummaryTerm}>Comment</dt>
          <dd className={styles.downtimeCloseSummaryComment}>{downtime.comment || MISSING_COMMENT_LABEL}</dd>
        </div>
      </dl>
    </AppCard>
  );
}
