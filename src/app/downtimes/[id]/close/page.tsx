import type { Metadata } from "next";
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
    <main className={styles.closeDowntimePage}>
      <h1 className={styles.closeDowntimePageTitle}>Close downtime</h1>
      <Suspense fallback={<CloseDowntimeLoading />}>
        <CloseDowntimeContent params={params} />
      </Suspense>
    </main>
  );
}
