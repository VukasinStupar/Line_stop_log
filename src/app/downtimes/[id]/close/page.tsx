import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CloseDowntimeContent } from "@/components/downtimes/CloseDowntimeContent";
import { CloseDowntimeLoading } from "@/components/downtimes/CloseDowntimeLoading";
import { APP_NAME } from "@/components/layout/appName";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: `Close downtime | ${APP_NAME}`,
};

export default function CloseDowntimePage({ params }: PageProps<"/downtimes/[id]/close">) {
  return (
    <main className={styles.closeDowntimePageMain}>
      <header className={styles.closeDowntimePageIntro}>
        <Link href="/" className={styles.closeDowntimePageBackLink}>
          <span aria-hidden="true">&larr;</span> Back to downtimes
        </Link>
        <h1 className={styles.closeDowntimePageHeading}>Close downtime</h1>
        <p className={styles.closeDowntimePageLead}>Enter when the line started running again.</p>
      </header>
      <Suspense fallback={<CloseDowntimeLoading />}>
        <CloseDowntimeContent params={params} />
      </Suspense>
    </main>
  );
}
