"use client";

import { AppButton } from "@/components/ui/AppButton";
import { AppDateTimeInput } from "@/components/ui/AppDateTimeInput";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import { useCloseDowntimeForm } from "./useCloseDowntimeForm";
import styles from "./CloseDowntimeForm.module.css";

const END_DATE_HINT = "When the line started running again. It must be after the start and cannot be in the future.";

type CloseDowntimeFormProps = {
  downtimeId: number;
  startDate: string;
};

export function CloseDowntimeForm({ downtimeId, startDate }: CloseDowntimeFormProps) {
  const { formError, isSaving, endDateFieldProps, submit } = useCloseDowntimeForm(downtimeId, startDate);

  return (
    <form noValidate onSubmit={submit} className={styles.closeDowntimeFormPanel}>
      {formError && (
        <p role="alert" className={styles.closeDowntimeFormAlert}>
          {formError}
        </p>
      )}
      <AppDateTimeInput
        label="End date"
        hint={END_DATE_HINT}
        className={styles.closeDowntimeFormEndDateGroup}
        controlClassName={styles.closeDowntimeFormEndDateControl}
        {...endDateFieldProps}
      />
      <div className={styles.closeDowntimeFormFooter}>
        <AppLinkButton href="/" variant="secondary" className={styles.closeDowntimeFormCancelAction}>
          Cancel
        </AppLinkButton>
        <AppButton type="submit" disabled={isSaving} className={styles.closeDowntimeFormSaveAction}>
          {isSaving ? "Saving..." : "Save"}
        </AppButton>
      </div>
    </form>
  );
}
