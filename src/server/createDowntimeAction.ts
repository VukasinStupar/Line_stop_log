"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  describeDowntimeOverlap,
  parseDowntimeForm,
  type DowntimeFormField,
  type DowntimeFormValues,
  type ValidDowntimeInput,
} from "@/domain/downtimeValidation";
import type { CreateDowntimeActionState } from "@/server/createDowntimeActionState";
import { createDowntimeWithoutOverlap, type CreateDowntimeOutcome } from "@/server/downtimeService";

const DOWNTIME_LIST_PATH = "/";
const CREATE_DOWNTIME_FAILED_MESSAGE = "The downtime could not be saved. Please try again.";

function readFormString(formData: FormData, field: DowntimeFormField): string {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

function readDowntimeFormValues(formData: FormData): DowntimeFormValues {
  return {
    line: readFormString(formData, "line"),
    startDate: readFormString(formData, "startDate"),
    endDate: readFormString(formData, "endDate"),
    cause: readFormString(formData, "cause"),
    comment: readFormString(formData, "comment"),
  };
}

function trySaveDowntime(input: ValidDowntimeInput): CreateDowntimeOutcome | null {
  try {
    return createDowntimeWithoutOverlap(input);
  } catch (error) {
    console.error("Failed to create downtime", error);
    return null;
  }
}

export async function createDowntimeAction(
  _previousState: CreateDowntimeActionState,
  formData: FormData,
): Promise<CreateDowntimeActionState> {
  const values = readDowntimeFormValues(formData);
  const validation = parseDowntimeForm(values);
  if (!validation.success) {
    return { values, fieldErrors: validation.fieldErrors, formError: null };
  }
  const outcome = trySaveDowntime(validation.input);
  if (outcome === null) {
    return { values, fieldErrors: {}, formError: CREATE_DOWNTIME_FAILED_MESSAGE };
  }
  if (outcome.status === "overlap") {
    return { values, fieldErrors: { startDate: describeDowntimeOverlap(outcome.conflict) }, formError: null };
  }
  revalidatePath(DOWNTIME_LIST_PATH);
  redirect(DOWNTIME_LIST_PATH);
}
