import { Suspense } from "react";
import { DowntimeList } from "@/components/downtimes/DowntimeList";
import { DowntimeListLoading } from "@/components/downtimes/DowntimeListLoading";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main className={styles.homePage}>
      <h1 className={styles.homePageTitle}>Downtimes</h1>
      <Suspense fallback={<DowntimeListLoading />}>
        <DowntimeList />
      </Suspense>
    </main>
  );
}
