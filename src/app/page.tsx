import { Suspense } from "react";
import { DowntimeListLoading } from "@/components/downtimes/DowntimeListLoading";
import { FilteredDowntimeList } from "@/components/downtimes/FilteredDowntimeList";
import styles from "./page.module.css";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <main className={styles.homePageMain}>
      <header className={styles.homePageIntro}>
        <h1 className={styles.homePageHeading}>Downtimes</h1>
        <p className={styles.homePageLead}>Every recorded line stop, newest first. Select a pending stop to close it.</p>
      </header>
      <Suspense fallback={<DowntimeListLoading />}>
        <FilteredDowntimeList searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
