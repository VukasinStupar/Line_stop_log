"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  DOWNTIME_CLOSE_MESSAGES,
  parseCloseDowntimeForm,
  type CloseDowntimeFormValues,
} from "@/domain/closeDowntimeValidation";
import type { Downtime } from "@/domain/downtime";
import { describeDowntimeOverlap } from "@/domain/downtimeValidation";
import type { CloseDowntimeActionState } from "@/server/closeDowntimeActionState";
import { closeDowntimeWithoutOverlap, findDowntime, type CloseDowntimeOutcome } from "@/server/downtimeService";

const CLOSED_DOWNTIME_REDIRECT_PATH = "/";
const CLOSE_DOWNTIME_FAILED_MESSAGE = "The downtime could not be closed. Please try again.";

function readCloseFormString(formData: FormData, field: "id" | "endDate"): string {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

function tryCloseDowntime(downtime: Downtime, endDate: string): CloseDowntimeOutcome | null {
  try {
    return closeDowntimeWithoutOverlap(downtime, endDate);
  } catch (error) {
    console.error("Failed to close downtime", error);
    return null;
  }
}

function tryFindDowntime(id: string): Downtime | null | undefined {
  try {
    return findDowntime(id);
  } catch (error) {
    console.error("Failed to load downtime", error);
    return undefined;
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
  const downtime = tryFindDowntime(readCloseFormString(formData, "id"));
  if (downtime === undefined) {
    return toFormErrorState(values, CLOSE_DOWNTIME_FAILED_MESSAGE);
  }
  if (downtime === null) {
    return toFormErrorState(values, DOWNTIME_CLOSE_MESSAGES.notFound);
  }
  if (downtime.endDate !== null) {
    return toFormErrorState(values, DOWNTIME_CLOSE_MESSAGES.alreadyClosed);
  }
  const validation = parseCloseDowntimeForm(values, downtime.startDate);
  if (!validation.success) {
    return { values, fieldErrors: validation.fieldErrors, formError: null };
  }
  const outcome = tryCloseDowntime(downtime, validation.endDate);
  if (outcome === null) {
    return toFormErrorState(values, CLOSE_DOWNTIME_FAILED_MESSAGE);
  }
  if (outcome.status === "notPending") {
    return toFormErrorState(values, DOWNTIME_CLOSE_MESSAGES.alreadyClosed);
  }
  if (outcome.status === "overlap") {
    return { values, fieldErrors: { endDate: describeDowntimeOverlap(outcome.conflict) }, formError: null };
  }
  revalidatePath(CLOSED_DOWNTIME_REDIRECT_PATH);
  redirect(CLOSED_DOWNTIME_REDIRECT_PATH);
}
