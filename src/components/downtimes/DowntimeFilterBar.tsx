"use client";

import { use } from "react";
import { browser } from "react-dom";
import { DOWNTIME_LINES } from "@/domain/downtime";
import {
  DOWNTIME_LINE_FILTER_ALL,
  type DowntimeListFilterErrors,
  type DowntimeListFilterValues,
} from "@/domain/downtimeListFilters";
import { AppButton } from "@/components/ui/AppButton";
import { AppDateTimeInput } from "@/components/ui/AppDateTimeInput";
import { AppSelect, type AppSelectOption } from "@/components/ui/AppSelect";
import { useDowntimeFilterBar } from "./useDowntimeFilterBar";
import styles from "./DowntimeFilterBar.module.css";

const LINE_FILTER_OPTIONS: AppSelectOption[] = [
  { value: DOWNTIME_LINE_FILTER_ALL, label: "All lines" },
  ...DOWNTIME_LINES.map((line) => ({ value: String(line), label: `Line ${line}` })),
];

const BROWSER_ONLY_REASON = "Filter dates are shown in the local time zone of the browser.";

type DowntimeFilterBarProps = {
  appliedValues: DowntimeListFilterValues;
  appliedErrors: DowntimeListFilterErrors;
};

export function DowntimeFilterBar({ appliedValues, appliedErrors }: DowntimeFilterBarProps) {
  use(browser(BROWSER_ONLY_REASON));
  const { isApplying, getFieldProps, apply, clear } = useDowntimeFilterBar(appliedValues, appliedErrors);

  return (
    <form role="search" aria-label="Filter downtimes" noValidate onSubmit={apply} className={styles.downtimeFilterBar}>
      <AppSelect
        label="Line"
        options={LINE_FILTER_OPTIONS}
        className={styles.downtimeFilterBarLineField}
        controlClassName={styles.downtimeFilterBarLineSelect}
        {...getFieldProps("line")}
      />
      <AppDateTimeInput
        label="From"
        className={styles.downtimeFilterBarFromField}
        controlClassName={styles.downtimeFilterBarFromInput}
        {...getFieldProps("from")}
      />
      <AppDateTimeInput
        label="To"
        className={styles.downtimeFilterBarToField}
        controlClassName={styles.downtimeFilterBarToInput}
        {...getFieldProps("to")}
      />
      <div className={styles.downtimeFilterBarActions}>
        <AppButton type="submit" disabled={isApplying} className={styles.downtimeFilterBarApplyButton}>
          {isApplying ? "Applying..." : "Apply"}
        </AppButton>
        <AppButton
          variant="secondary"
          disabled={isApplying}
          onClick={clear}
          className={styles.downtimeFilterBarClearButton}
        >
          Clear
        </AppButton>
      </div>
    </form>
  );
}
