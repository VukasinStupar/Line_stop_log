"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DOWNTIME_CLOSE_MESSAGES, type CloseDowntimeFormValues } from "@/domain/closeDowntimeValidation";
import type { CloseDowntimeActionState } from "@/server/closeDowntimeActionState";
import { closeDowntime, type CloseDowntimeOutcome } from "@/server/downtimeService";

const CLOSED_DOWNTIME_REDIRECT_PATH = "/";
const CLOSE_DOWNTIME_FAILED_MESSAGE = "The downtime could not be closed. Please try again.";

function readCloseFormString(formData: FormData, field: "id" | "endDate"): string {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

function tryCloseDowntime(id: string, values: CloseDowntimeFormValues): CloseDowntimeOutcome | null {
  try {
    return closeDowntime(id, values);
  } catch (error) {
    console.error("Failed to close downtime", error);
    return null;
  }
}

function toFormErrorState(values: CloseDowntimeFormValues, formError: string): CloseDowntimeActionState {
  return { values, fieldErrors: {}, formError };
}

export async function closeDowntimeAction(
  _previousState: CloseDowntimeActionState,
  formData: FormData,
): Promise<CloseDowntimeActionState> {
  const values: CloseDowntimeFormValues = { endDate: readCloseFormString(formData, "endDate") };
  const outcome = tryCloseDowntime(readCloseFormString(formData, "id"), values);
  if (outcome === null) {
    return toFormErrorState(values, CLOSE_DOWNTIME_FAILED_MESSAGE);
  }
  if (outcome.status === "notFound" || outcome.status === "alreadyClosed") {
    return toFormErrorState(values, DOWNTIME_CLOSE_MESSAGES[outcome.status]);
  }
  if (outcome.status !== "closed") {
    return { values, fieldErrors: outcome.fieldErrors, formError: null };
  }
  revalidatePath(CLOSED_DOWNTIME_REDIRECT_PATH);
  redirect(CLOSED_DOWNTIME_REDIRECT_PATH);
}
