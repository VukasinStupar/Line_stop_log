"use client";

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

const COMMENT_ROWS = 5;

export function CreateDowntimeForm() {
  const {
    commentLength,
    selectedCause,
    formError,
    isSaving,
    latestSelectableDateTime,
    getFieldProps,
    refreshLatestSelectableDateTime,
    submit,
  } = useCreateDowntimeForm();

  return (
    <form noValidate onSubmit={submit} className={styles.createDowntimeForm}>
      {formError && (
        <p role="alert" className={styles.createDowntimeFormError}>
          {formError}
        </p>
      )}
      <AppSelect
        label="Line"
        options={LINE_OPTIONS}
        placeholder="Select a line"
        required
        className={styles.createDowntimeFormLineField}
        controlClassName={styles.createDowntimeFormLineSelect}
        {...getFieldProps("line")}
      />
      <div className={styles.createDowntimeFormDateRow}>
        <AppDateTimeInput
          label="Start date"
          required
          max={latestSelectableDateTime}
          onFocus={refreshLatestSelectableDateTime}
          className={styles.createDowntimeFormStartDateField}
          controlClassName={styles.createDowntimeFormStartDateInput}
          {...getFieldProps("startDate")}
        />
        <AppDateTimeInput
          label="End date (optional)"
          hint={END_DATE_HINT}
          max={latestSelectableDateTime}
          onFocus={refreshLatestSelectableDateTime}
          className={styles.createDowntimeFormEndDateField}
          controlClassName={styles.createDowntimeFormEndDateInput}
          {...getFieldProps("endDate")}
        />
      </div>
      <AppSelect
        label="Cause"
        options={CAUSE_OPTIONS}
        placeholder="Select a cause"
        required
        className={styles.createDowntimeFormCauseField}
        controlClassName={styles.createDowntimeFormCauseSelect}
        {...getFieldProps("cause")}
      />
      <AppTextarea
        label="Comment"
        required
        rows={COMMENT_ROWS}
        placeholder={getDowntimeCommentPlaceholder(selectedCause)}
        maxLength={DOWNTIME_COMMENT_MAX_LENGTH}
        hint={`${commentLength} / ${DOWNTIME_COMMENT_MAX_LENGTH} characters`}
        hintClassName={styles.createDowntimeFormCommentCounter}
        className={styles.createDowntimeFormCommentField}
        controlClassName={styles.createDowntimeFormCommentTextarea}
        {...getFieldProps("comment")}
      />
      <div className={styles.createDowntimeFormActions}>
        <AppLinkButton href="/" variant="secondary" className={styles.createDowntimeFormCancelButton}>
          Cancel
        </AppLinkButton>
        <AppButton type="submit" disabled={isSaving} className={styles.createDowntimeFormSaveButton}>
          {isSaving ? "Saving..." : "Save"}
        </AppButton>
      </div>
    </form>
  );
}
