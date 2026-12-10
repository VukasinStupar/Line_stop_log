"use client";

import { useId } from "react";
import { DOWNTIME_CAUSES, DOWNTIME_CAUSE_LABELS, DOWNTIME_LINES, PENDING_DOWNTIME_LABEL } from "@/domain/downtime";
import { DOWNTIME_COMMENT_MAX_LENGTH } from "@/domain/downtimeValidation";
import { AppButton } from "@/components/ui/AppButton";
import { AppDateTimeInput } from "@/components/ui/AppDateTimeInput";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import { AppSelect, type AppSelectOption } from "@/components/ui/AppSelect";
import { AppTextarea } from "@/components/ui/AppTextarea";
import { getDowntimeCommentPlaceholder } from "./downtimeCauseCommentExamples";
import { useCreateDowntimeForm } from "./useCreateDowntimeForm";
import styles from "./CreateDowntimeForm.module.css";

const LINE_OPTIONS: AppSelectOption[] = DOWNTIME_LINES.map((line) => ({ value: String(line), label: `Line ${line}` }));

const CAUSE_OPTIONS: AppSelectOption[] = DOWNTIME_CAUSES.map((cause) => ({
  value: cause,
  label: DOWNTIME_CAUSE_LABELS[cause],
}));

const END_DATE_HINT = `Leave empty if the line is still stopped. It will be shown as ${PENDING_DOWNTIME_LABEL}.`;

const END_DATE_DISABLED_HINT = "Enter the start date first";

const COMMENT_ROWS = 5;

export function CreateDowntimeForm() {
  const sectionTitleIdPrefix = useId();
  const lineSectionTitleId = `${sectionTitleIdPrefix}line-section-title`;
  const timeSectionTitleId = `${sectionTitleIdPrefix}time-section-title`;
  const reasonSectionTitleId = `${sectionTitleIdPrefix}reason-section-title`;
  const {
    commentLength,
    selectedCause,
    isEndDateEnabled,
    earliestSelectableEndDateTime,
    formError,
    isSaving,
    latestSelectableDateTime,
    getFieldProps,
    getDateFieldProps,
    submit,
  } = useCreateDowntimeForm();

  return (
    <form noValidate onSubmit={submit} className={styles.createDowntimeFormPanel}>
      {formError && (
        <p role="alert" className={styles.createDowntimeFormAlert}>
          {formError}
        </p>
      )}
      <div role="group" aria-labelledby={lineSectionTitleId} className={styles.createDowntimeFormLineSection}>
        <h2 id={lineSectionTitleId} className={styles.createDowntimeFormLineSectionTitle}>
          Production line
        </h2>
        <AppSelect
          label="Line"
          options={LINE_OPTIONS}
          placeholder="Select a line"
          required
          className={styles.createDowntimeFormLineGroup}
          controlClassName={styles.createDowntimeFormLineControl}
          {...getFieldProps("line")}
        />
      </div>
      <div role="group" aria-labelledby={timeSectionTitleId} className={styles.createDowntimeFormTimeSection}>
        <h2 id={timeSectionTitleId} className={styles.createDowntimeFormTimeSectionTitle}>
          Time
        </h2>
        <div className={styles.createDowntimeFormDateGrid}>
          <AppDateTimeInput
            label="Start date"
            max={latestSelectableDateTime}
            className={styles.createDowntimeFormStartDateGroup}
            controlClassName={styles.createDowntimeFormStartDateControl}
            {...getDateFieldProps("startDate")}
          />
          <AppDateTimeInput
            label="End date (optional)"
            hint={isEndDateEnabled ? END_DATE_HINT : END_DATE_DISABLED_HINT}
            disabled={!isEndDateEnabled}
            min={earliestSelectableEndDateTime}
            max={latestSelectableDateTime}
            clearable
            pickerTitle="Choose end date"
            className={styles.createDowntimeFormEndDateGroup}
            controlClassName={styles.createDowntimeFormEndDateControl}
            {...getDateFieldProps("endDate")}
          />
        </div>
      </div>
      <div role="group" aria-labelledby={reasonSectionTitleId} className={styles.createDowntimeFormReasonSection}>
        <h2 id={reasonSectionTitleId} className={styles.createDowntimeFormReasonSectionTitle}>
          Reason
        </h2>
        <div className={styles.createDowntimeFormReasonFields}>
          <AppSelect
            label="Cause"
            options={CAUSE_OPTIONS}
            placeholder="Select a cause"
            required
            className={styles.createDowntimeFormCauseGroup}
            controlClassName={styles.createDowntimeFormCauseControl}
            {...getFieldProps("cause")}
          />
          <AppTextarea
            label="Comment"
            required
            rows={COMMENT_ROWS}
            placeholder={getDowntimeCommentPlaceholder(selectedCause)}
            maxLength={DOWNTIME_COMMENT_MAX_LENGTH}
            hint={`${commentLength} / ${DOWNTIME_COMMENT_MAX_LENGTH} characters`}
            hintClassName={styles.createDowntimeFormCommentCharacterCount}
            className={styles.createDowntimeFormCommentGroup}
            controlClassName={styles.createDowntimeFormCommentControl}
            {...getFieldProps("comment")}
          />
        </div>
      </div>
      <div className={styles.createDowntimeFormFooter}>
        <AppLinkButton href="/" variant="secondary" className={styles.createDowntimeFormCancelAction}>
          Cancel
        </AppLinkButton>
        <AppButton type="submit" disabled={isSaving} className={styles.createDowntimeFormSaveAction}>
          {isSaving ? "Saving..." : "Save"}
        </AppButton>
      </div>
    </form>
  );
}
