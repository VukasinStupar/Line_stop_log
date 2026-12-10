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
import { useDowntimeFilterBar, type DowntimeFilterTargetPath } from "./useDowntimeFilterBar";
import styles from "./DowntimeFilterBar.module.css";

const LINE_FILTER_OPTIONS: AppSelectOption[] = [
  { value: DOWNTIME_LINE_FILTER_ALL, label: "All lines" },
  ...DOWNTIME_LINES.map((line) => ({ value: String(line), label: `Line ${line}` })),
];

const TO_DISABLED_HINT = "Enter From first";

const BROWSER_ONLY_REASON = "Filter dates are shown in the local time zone of the browser.";

type DowntimeFilterBarProps = {
  targetPath: DowntimeFilterTargetPath;
  searchLabel: string;
  appliedValues: DowntimeListFilterValues;
  appliedErrors: DowntimeListFilterErrors;
};

export function DowntimeFilterBar({ targetPath, searchLabel, appliedValues, appliedErrors }: DowntimeFilterBarProps) {
  use(browser(BROWSER_ONLY_REASON));
  const { isApplying, isToEnabled, earliestSelectableTo, getLineFieldProps, getDateFieldProps, apply, clear } = useDowntimeFilterBar(
    targetPath,
    appliedValues,
    appliedErrors,
  );

  return (
    <form role="search" aria-label={searchLabel} noValidate onSubmit={apply} className={styles.downtimeFilterBarForm}>
      <AppSelect
        label="Line"
        options={LINE_FILTER_OPTIONS}
        className={styles.downtimeFilterBarLineGroup}
        controlClassName={styles.downtimeFilterBarLineControl}
        {...getLineFieldProps()}
      />
      <AppDateTimeInput
        label="From"
        pickerTitle="Choose the From date"
        className={styles.downtimeFilterBarFromGroup}
        clearable
        controlClassName={styles.downtimeFilterBarFromControl}
        {...getDateFieldProps("from")}
      />
      <AppDateTimeInput
        label="To"
        pickerTitle="Choose the To date"
        hint={isToEnabled ? undefined : TO_DISABLED_HINT}
        disabled={!isToEnabled}
        min={earliestSelectableTo}
        className={styles.downtimeFilterBarToGroup}
        clearable
        controlClassName={styles.downtimeFilterBarToControl}
        {...getDateFieldProps("to")}
      />
      <div className={styles.downtimeFilterBarButtonRow}>
        <AppButton type="submit" disabled={isApplying} className={styles.downtimeFilterBarApplyAction}>
          {isApplying ? "Applying..." : "Apply"}
        </AppButton>
        <AppButton
          variant="secondary"
          disabled={isApplying}
          onClick={clear}
          className={styles.downtimeFilterBarClearAction}
        >
          Clear
        </AppButton>
      </div>
    </form>
  );
}
