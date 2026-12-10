import "server-only";
import { connection } from "next/server";
import { insertDowntime, listDowntimesNewestFirst, type DowntimeRecord } from "@/db/downtimeRepository";
import { isDowntimeCause, isDowntimeLine, type Downtime } from "@/domain/downtime";
import type { ValidDowntimeInput } from "@/domain/downtimeValidation";

function toDowntime(record: DowntimeRecord): Downtime {
  const { line, cause } = record;
  if (!isDowntimeLine(line) || !isDowntimeCause(cause)) {
    throw new Error(`Downtime ${record.id} has an unknown line or cause`);
  }
  return { ...record, line, cause };
}

export async function getDowntimesNewestFirst(): Promise<Downtime[]> {
  await connection();
  return listDowntimesNewestFirst().map(toDowntime);
}

export function createDowntime(input: ValidDowntimeInput): Downtime {
  return toDowntime(insertDowntime(input));
}
