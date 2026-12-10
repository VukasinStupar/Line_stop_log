import type { Downtime } from "./downtime";

const MILLISECONDS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

export const MAX_DOWNTIME_DURATION_DAYS = 7;

export const MAX_DOWNTIME_DURATION_MS =
  MAX_DOWNTIME_DURATION_DAYS * MINUTES_PER_DAY * MILLISECONDS_PER_MINUTE;

export function toWholeMinutes(durationMs: number): number {
  return Math.floor(durationMs / MILLISECONDS_PER_MINUTE);
}

export function calculateDowntimeDurationMinutes(
  downtime: Pick<Downtime, "startDate" | "endDate">,
): number | null {
  if (downtime.endDate === null) {
    return null;
  }
  return toWholeMinutes(Date.parse(downtime.endDate) - Date.parse(downtime.startDate));
}

export function formatDowntimeDuration(durationMinutes: number): string {
  if (durationMinutes < MINUTES_PER_HOUR) {
    return `${durationMinutes} min`;
  }
  const hours = Math.floor(durationMinutes / MINUTES_PER_HOUR);
  const minutes = String(durationMinutes % MINUTES_PER_HOUR).padStart(2, "0");
  return `${hours}:${minutes}h`;
}
