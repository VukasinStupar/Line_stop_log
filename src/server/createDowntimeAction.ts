"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  parseDowntimeForm,
  type DowntimeFormField,
  type DowntimeFormValues,
  type ValidDowntimeInput,
} from "@/domain/downtimeValidation";
import type { CreateDowntimeActionState } from "@/server/createDowntimeActionState";
import { createDowntime } from "@/server/downtimeService";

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

function trySaveDowntime(input: ValidDowntimeInput): boolean {
  try {
    createDowntime(input);
    return true;
  } catch (error) {
    console.error("Failed to create downtime", error);
    return false;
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
  if (!trySaveDowntime(validation.input)) {
    return { values, fieldErrors: {}, formError: CREATE_DOWNTIME_FAILED_MESSAGE };
  }
  revalidatePath(DOWNTIME_LIST_PATH);
  redirect(DOWNTIME_LIST_PATH);
}
