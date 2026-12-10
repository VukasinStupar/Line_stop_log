import { Suspense } from "react";
import { ResetOnLeave } from "@/components/layout/ResetOnLeave";
import {
  DOWNTIME_LIST_FILTER_FIELDS,
  parseDowntimeSearchParams,
  type DowntimeSearchParams,
} from "@/domain/downtimeListFilters";
import { DowntimeFilterBar } from "@/components/downtimes/DowntimeFilterBar";
import { DowntimeFilterBarLoading } from "@/components/downtimes/DowntimeFilterBarLoading";
import { StatisticsContent } from "./StatisticsContent";
import { StatisticsLoading } from "./StatisticsLoading";
import styles from "./FilteredStatistics.module.css";

type FilteredStatisticsProps = {
  searchParams: Promise<DowntimeSearchParams>;
};

export async function FilteredStatistics({ searchParams }: FilteredStatisticsProps) {
  const filterResult = parseDowntimeSearchParams(await searchParams);
  const filterKey = DOWNTIME_LIST_FILTER_FIELDS.map((field) => filterResult.values[field]).join("|");

  return (
    <>
      <Suspense fallback={<DowntimeFilterBarLoading />}>
        <ResetOnLeave>
          <DowntimeFilterBar
            key={filterKey}
            targetPath="/summary"
            searchLabel="Filter summary"
            appliedValues={filterResult.values}
            appliedErrors={filterResult.success ? {} : filterResult.fieldErrors}
          />
        </ResetOnLeave>
      </Suspense>
      {filterResult.success ? (
        <Suspense key={filterKey} fallback={<StatisticsLoading />}>
          <StatisticsContent criteria={filterResult.criteria} />
        </Suspense>
      ) : (
        <p role="alert" className={styles.filteredStatisticsInvalidNotice}>
          The filters are invalid. Correct the highlighted fields and apply them again, or clear the filters.
        </p>
      )}
    </>
  );
}
