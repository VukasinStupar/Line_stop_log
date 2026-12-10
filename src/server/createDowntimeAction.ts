"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { DowntimeFormField, DowntimeFormValues } from "@/domain/downtimeValidation";
import type { CreateDowntimeActionState } from "@/server/createDowntimeActionState";
import { createDowntime, type CreateDowntimeOutcome } from "@/server/downtimeService";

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

function trySaveDowntime(values: DowntimeFormValues): CreateDowntimeOutcome | null {
  try {
    return createDowntime(values);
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
  const outcome = trySaveDowntime(values);
  if (outcome === null) {
    return { values, fieldErrors: {}, formError: CREATE_DOWNTIME_FAILED_MESSAGE };
  }
  if (outcome.status !== "created") {
    return { values, fieldErrors: outcome.fieldErrors, formError: null };
  }
  revalidatePath(DOWNTIME_LIST_PATH);
  redirect(DOWNTIME_LIST_PATH);
}
