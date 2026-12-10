import "server-only";
import { connection } from "next/server";
import {
  closePendingDowntime,
  findDowntimeById,
  findOverlappingDowntime,
  insertDowntime,
  listDowntimesNewestFirst,
  type DowntimeRecord,
} from "@/db/downtimeRepository";
import {
  parseCloseDowntimeForm,
  type CloseDowntimeFieldErrors,
  type CloseDowntimeInput,
} from "@/domain/closeDowntimeValidation";
import { isDowntimeCause, isDowntimeLine, type Downtime } from "@/domain/downtime";
import type { DowntimeListFilterCriteria } from "@/domain/downtimeListFilters";
import { summarizeDowntimes, type DowntimeSummary } from "@/domain/downtimeSummary";
import {
  describeDowntimeOverlap,
  parseDowntimeForm,
  type DowntimeFieldErrors,
  type DowntimeFormInput,
} from "@/domain/downtimeValidation";

export type CreateDowntimeOutcome =
  | { status: "created"; downtime: Downtime }
  | { status: "invalid"; fieldErrors: DowntimeFieldErrors }
  | { status: "overlap"; fieldErrors: DowntimeFieldErrors };

export type CloseDowntimeOutcome =
  | { status: "closed"; downtime: Downtime }
  | { status: "notFound" }
  | { status: "alreadyClosed" }
  | { status: "invalid"; fieldErrors: CloseDowntimeFieldErrors }
  | { status: "overlap"; fieldErrors: CloseDowntimeFieldErrors };

const DOWNTIME_ID_PATTERN = /^[1-9]\d*$/;

function toDowntime(record: DowntimeRecord): Downtime {
  const { line, cause } = record;
  if (!isDowntimeLine(line) || !isDowntimeCause(cause)) {
    throw new Error(`Downtime ${record.id} has an unknown line or cause`);
  }
  return { ...record, line, cause };
}

export function parseDowntimeId(value: string): number | null {
  if (!DOWNTIME_ID_PATTERN.test(value)) {
    return null;
  }
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

export async function getDowntimesNewestFirst(criteria: DowntimeListFilterCriteria = {}): Promise<Downtime[]> {
  await connection();
  return listDowntimesNewestFirst(criteria).map(toDowntime);
}

export async function getDowntimeSummary(criteria: DowntimeListFilterCriteria = {}): Promise<DowntimeSummary> {
  await connection();
  const downtimes = listDowntimesNewestFirst(criteria).map(toDowntime);
  return summarizeDowntimes(downtimes, criteria, new Date());
}

export async function getDowntimeById(id: string): Promise<Downtime | null> {
  await connection();
  return findDowntime(id);
}

export function findDowntime(id: string): Downtime | null {
  const downtimeId = parseDowntimeId(id);
  if (downtimeId === null) {
    return null;
  }
  const record = findDowntimeById(downtimeId);
  return record === null ? null : toDowntime(record);
}

export function createDowntime(values: DowntimeFormInput): CreateDowntimeOutcome {
  const validation = parseDowntimeForm(values);
  if (!validation.success) {
    return { status: "invalid", fieldErrors: validation.fieldErrors };
  }
  const conflict = findOverlappingDowntime(validation.input);
  if (conflict !== null) {
    return { status: "overlap", fieldErrors: { startDate: describeDowntimeOverlap(toDowntime(conflict)) } };
  }
  return { status: "created", downtime: toDowntime(insertDowntime(validation.input)) };
}

export function closeDowntime(id: string, values: CloseDowntimeInput): CloseDowntimeOutcome {
  const downtime = findDowntime(id);
  if (downtime === null) {
    return { status: "notFound" };
  }
  if (downtime.endDate !== null) {
    return { status: "alreadyClosed" };
  }
  const validation = parseCloseDowntimeForm(values, downtime.startDate);
  if (!validation.success) {
    return { status: "invalid", fieldErrors: validation.fieldErrors };
  }
  const conflict = findOverlappingDowntime({
    line: downtime.line,
    startDate: downtime.startDate,
    endDate: validation.endDate,
    excludeId: downtime.id,
  });
  if (conflict !== null) {
    return { status: "overlap", fieldErrors: { endDate: describeDowntimeOverlap(toDowntime(conflict)) } };
  }
  const closedRecord = closePendingDowntime(downtime.id, validation.endDate);
  return closedRecord === null ? { status: "alreadyClosed" } : { status: "closed", downtime: toDowntime(closedRecord) };
}
