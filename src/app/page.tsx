import { Suspense } from "react";
import { DowntimeListLoading } from "@/components/downtimes/DowntimeListLoading";
import { FilteredDowntimeList } from "@/components/downtimes/FilteredDowntimeList";
import styles from "./page.module.css";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <main className={styles.homePage}>
      <h1 className={styles.homePageTitle}>Downtimes</h1>
      <Suspense fallback={<DowntimeListLoading />}>
        <FilteredDowntimeList searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
