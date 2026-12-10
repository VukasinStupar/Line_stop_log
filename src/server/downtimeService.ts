import "server-only";
import { connection } from "next/server";
import {
  closePendingDowntime,
  findDowntimeById,
  findOverlappingDowntime,
  findPendingDowntimeOnLine,
  insertDowntime,
  listDowntimesNewestFirst,
  type DowntimeRecord,
} from "@/db/downtimeRepository";
import { isDowntimeCause, isDowntimeLine, type Downtime } from "@/domain/downtime";
import type { DowntimeListFilterCriteria } from "@/domain/downtimeListFilters";
import type { ValidDowntimeInput } from "@/domain/downtimeValidation";

export type CreateDowntimeOutcome =
  | { status: "created"; downtime: Downtime }
  | { status: "overlap"; conflict: Downtime };

export type CloseDowntimeOutcome =
  | { status: "closed"; downtime: Downtime }
  | { status: "overlap"; conflict: Downtime }
  | { status: "notPending" };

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

export function createDowntimeWithoutOverlap(input: ValidDowntimeInput): CreateDowntimeOutcome {
  const pendingDowntimeOnLine = findPendingDowntimeOnLine(input.line);
  if (pendingDowntimeOnLine !== null) {
    return { status: "overlap", conflict: toDowntime(pendingDowntimeOnLine) };
  }
  const overlappingDowntime = findOverlappingDowntime(input);
  if (overlappingDowntime !== null) {
    return { status: "overlap", conflict: toDowntime(overlappingDowntime) };
  }
  return { status: "created", downtime: toDowntime(insertDowntime(input)) };
}

export function closeDowntimeWithoutOverlap(downtime: Downtime, endDate: string): CloseDowntimeOutcome {
  const conflict = findOverlappingDowntime({
    line: downtime.line,
    startDate: downtime.startDate,
    endDate,
    excludeId: downtime.id,
  });
  if (conflict !== null) {
    return { status: "overlap", conflict: toDowntime(conflict) };
  }
  const closedRecord = closePendingDowntime(downtime.id, endDate);
  return closedRecord === null ? { status: "notPending" } : { status: "closed", downtime: toDowntime(closedRecord) };
}
