import { Suspense } from "react";
import {
  DOWNTIME_LIST_FILTER_FIELDS,
  parseDowntimeSearchParams,
  type DowntimeSearchParams,
} from "@/domain/downtimeListFilters";
import { DowntimeFilterBar } from "./DowntimeFilterBar";
import { DowntimeFilterBarLoading } from "./DowntimeFilterBarLoading";
import { DowntimeList } from "./DowntimeList";
import { DowntimeListLoading } from "./DowntimeListLoading";
import styles from "./FilteredDowntimeList.module.css";

type FilteredDowntimeListProps = {
  searchParams: Promise<DowntimeSearchParams>;
};

export async function FilteredDowntimeList({ searchParams }: FilteredDowntimeListProps) {
  const filterResult = parseDowntimeSearchParams(await searchParams);
  const filterKey = DOWNTIME_LIST_FILTER_FIELDS.map((field) => filterResult.values[field]).join("|");

  return (
    <>
      <Suspense fallback={<DowntimeFilterBarLoading />}>
        <DowntimeFilterBar
          key={filterKey}
          appliedValues={filterResult.values}
          appliedErrors={filterResult.success ? {} : filterResult.fieldErrors}
        />
      </Suspense>
      {filterResult.success ? (
        <Suspense key={filterKey} fallback={<DowntimeListLoading />}>
          <DowntimeList criteria={filterResult.criteria} />
        </Suspense>
      ) : (
        <p role="alert" className={styles.filteredDowntimeListInvalidMessage}>
          The filters are invalid. Correct the highlighted fields and apply them again, or clear the filters.
        </p>
      )}
    </>
  );
}
