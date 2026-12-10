import { Suspense } from "react";
import { ResetOnLeave } from "@/components/layout/ResetOnLeave";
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
        <ResetOnLeave>
          <DowntimeFilterBar
            key={filterKey}
            targetPath="/"
            searchLabel="Filter downtimes"
            appliedValues={filterResult.values}
            appliedErrors={filterResult.success ? {} : filterResult.fieldErrors}
          />
        </ResetOnLeave>
      </Suspense>
      {filterResult.success ? (
        <Suspense key={filterKey} fallback={<DowntimeListLoading />}>
          <DowntimeList criteria={filterResult.criteria} />
        </Suspense>
      ) : (
        <p role="alert" className={styles.filteredDowntimeListInvalidNotice}>
          The filters are invalid. Correct the highlighted fields and apply them again, or clear the filters.
        </p>
      )}
    </>
  );
}
