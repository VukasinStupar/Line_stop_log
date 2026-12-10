import type { Metadata } from "next";
import { Suspense } from "react";
import { APP_NAME } from "@/components/layout/appName";
import { FilteredStatistics } from "@/components/statistics/FilteredStatistics";
import { StatisticsLoading } from "@/components/statistics/StatisticsLoading";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: `Summary | ${APP_NAME}`,
};

export default function SummaryPage({ searchParams }: PageProps<"/summary">) {
  return (
    <main className={styles.summaryPageMain}>
      <header className={styles.summaryPageIntro}>
        <h1 className={styles.summaryPageHeading}>Summary</h1>
        <p className={styles.summaryPageLead}>Downtime statistics per line and per cause for the selected filters.</p>
        <p className={styles.summaryPageTimeNote}>
          <strong className={styles.summaryPageTimeNoteTitle}>How time is counted:</strong> pending downtimes count
          until now, and when From or To is set, only the time inside the selected range is counted.
        </p>
      </header>
      <Suspense fallback={<StatisticsLoading />}>
        <FilteredStatistics searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
